import { ArrowLeftCircleIcon, ArrowLeftIcon, ArrowUpTrayIcon, ClipboardDocumentIcon, InformationCircleIcon } from "@heroicons/react/24/outline";
import { ravenAtom } from "atoms";
import useTranslation from "hooks/use-translation";
import Joi from "joi";
import { useAtom } from "jotai";
import React, { useContext, useEffect, useMemo } from "react";
import { API_HOST, CHANNEL_FEE_OBJECT_ID, INTERVAL_OBJECT_ID, RPID, SUI_USD_PRICE_OBJECT_ID, SWALL_CHANNEL_PACKAGE_ID } from "lib/api/move";
import { useState } from "react";
import ImageUploading from 'react-images-uploading'
import { Drawer } from "vaul";
import { CHANNEL_CONFIRM_ROUTE, CHANNEL_MUTATEDB_API_ROUTE, CHANNEL_MUTATEKV_API_ROUTE, 
    CHANNEL_OVERVIEW_ROUTE, LICENSE_MUTATEKV_API_ROUTE, 
    LICENSE_STATUS, LICENSE_TRANSACTION_TYPE, MEMBER_ADDRESS_OVERVIEW_PLUS_KV_API_ROUTE, SUI_MIST, 
    LICENSE_ADDRESS_OVERVIEW_PLUS_KV_API_ROUTE,
    MEMBER_CHANNEL_OVERVIEW_PLUS_KV_API_ROUTE,
    LICENSE_CHANNEL_OVERVIEW_PLUS_KV_API_ROUTE,
    PROTOCOL_DESTINATION,
    LICENSE_BUY_MUTATEDB_API_ROUTE,
    MEMBER_JOIN_API_ROUTE,
    MEMBER_MUTATEKV_API_ROUTE} from 'const';
import { cropImage } from "utils/crop";
import Cropper from "react-easy-crop";
import {
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
  } from "@mui/material";
import { LuUploadCloud } from "react-icons/lu";
import axios from "axios";
import { useRouter } from "next/router";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useChannelMutation } from "lib/hooks/api";
import { supported, create, get } from "@github/webauthn-json";
import { sui } from 'lib/api/shinami';
import { getNostrKV } from "client/nostr";
import { GetServerSideProps } from "next";
import { fetchPost } from "client";
import { Kind } from "nostr-tools";
import CreateChannelCountdownDrawer from "components/create-channel-countdown";



const ImageUploadingButton = ({ value, onChange, types, maxSize, image,  ...props } 
    : {value: any, onChange: any, types: any, maxSize: any, image: any }) => {
    return (
      <ImageUploading value={value} onChange={onChange}>
        {({ onImageUpload, onImageUpdate, isDragging, dragProps, }) => (
        <div className="flex flex-col w-full">
            <button
                style={isDragging ? { color: 'red' } : undefined}
                className='className="w-screen bg-zinc-500/30 h-40'
                onClick={onImageUpload}
                {...dragProps}
            >   
                {/* {JSON.stringify(image)} */}
                {image.length > 0 ? (
                    <div className="flex justify-center w-full">
                        <img className="h-40" src={image[0].dataURL} alt="blab" />
                    </div>
                ): (
                    <div className="flex items-center gap-x-2 justify-center">
                        <div className="h-6 w-6 text-violet-950"><ArrowUpTrayIcon/></div>
                        <div className="text-base font-normal font-default leading-none text-violet-950">Upload Banner</div>
                    </div>
                )}
                
            </button>
            <div className="text-violet-950 text-sm font-normal font-default leading-tight mt-4 px-2">Upload Channel Banner(Max. 1200x1200px) <span className="text-red-600">*</span> </div>
            <div className="text-base font-normal font-default leading-none text-zinc-500 px-2">Supported formats: SVG, PNG, or JPG (Max. 2 MB)</div>
        </div>
        )}
      </ImageUploading>
    );
};

// const ImageCropper = ({
//     open,
//     image,
//     onComplete,
//     containerStyle,
//     ...props
//   }: {open: any, image: any, onComplete: any, containerStyle: any}) => {
//     const [crop, setCrop] = useState({ x: 0, y: 0 });
//     const [zoom, setZoom] = useState(1);
//     const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  
//     return (
//       <Dialog open={open} maxWidth="sm" fullWidth={true}>
//         <DialogTitle>Crop Image</DialogTitle>
  
//         <DialogContent>
//           <div style={containerStyle}>
//             <Cropper
//               image={image}
//               crop={crop}
//               zoom={zoom}
//               aspect={1}
//               onCropChange={setCrop}
//               onCropComplete={(_, croppedAreaPixels: any) => {
//                 setCroppedAreaPixels(croppedAreaPixels);
//               }}
//               onZoomChange={setZoom}
//               {...props}
//             />
//           </div>
//         </DialogContent>
  
//         <DialogActions>
//           <Button
//             color="primary"
//             onClick={() =>
//               onComplete(cropImage(image, croppedAreaPixels, console.log))
//             }
//           >
//             Finish
//           </Button>
//         </DialogActions>
//       </Dialog>
//     );
// };
export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    // let redirectTo = ''
    // if ( context.query.redirectTo ) {
    //   redirectTo = context.query.redirectTo as string
    //   console.log('in redirect redirectTo ' + redirectTo)
    // }
    
    let multisigAddress = slug
    let nostr = await getNostrKV(slug)
    //console.log('in channel create', JSON.stringify(nostr))
    return { props: { multisigAddress, nostr: nostr } };
}

export default withZkLoginSessionRequired( ({session, multisigAddress, nostr} 
    : {session: any, multisigAddress: string, nostr: any}) => {
    const {localSession, user} = session
    const [error, setError] = useState('');
    const [t,] = useTranslation();
    const [banner, setBanner] = useState('')
    const [channelName, setChannelName] = useState('')
    const [description, setDescription] = useState('')
    const [errorMessage, setErrorMessage] = useState('');
    const [inbalance, setInbalance] = useState(false)
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [raven] = useAtom(ravenAtom);
    const [image, setImage] = useState<any>([]);
    const router = useRouter()
    const [challenge, setChallenge] = useState("");
    const [dialogOpen, setDialogOpen] = useState(false)
    const [suiUSDMIST, setSuiUSDMIST] = useState(0)
    const [channelFeeMIST, setChannelFeeMIST] = useState(0)
    const {mutateAsync: createChannel, isPending: isCreating } = useChannelMutation(setErrorMessage)
    const [createChannelLoading, setCreateChannelLoading] = useState(false)


    useEffect(() => {
        const getData = async () => {
            let suiUsePriceData: any= await sui.getObject({
                id: SUI_USD_PRICE_OBJECT_ID,
                options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
            })
            console.log(suiUsePriceData.data?.content?.fields.price)
            let suiUSDMIST = suiUsePriceData.data?.content?.fields.price
            setSuiUSDMIST(suiUSDMIST)
        
            let channelFeeData: any= await sui.getObject({
                id: CHANNEL_FEE_OBJECT_ID,
                options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
            })
            console.log(channelFeeData.data?.content?.fields.price)
            let channelFeeMIST = channelFeeData.data?.content?.fields.price * SUI_MIST
            setChannelFeeMIST(channelFeeMIST)
        }
        getData()
    }, [])


    // useEffect(() => {
    //     const getData = async () => {
    //         let API_HOST2 = 'https://api.binance.com'
    //         axios
    //         .get(`${API_HOST2}/api/v3/ticker/price`)
    //         .then((res) => {
    //             //console.log(JSON.stringify(res.data))
    //             if (res.data && res.data.length > 0) {
    //                 let pr = res.data.filter((p: any) => p.symbol === 'SUIUSDT')
    //                 // console.log(pr[0].price)
                   
    //                // console.log('priceRoundup', priceRoundup)
    //                 setPrice(pr[0].price)
    //             }
    //             // setPrice(res.data)
    //         })
    //         .catch((err) => console.log(err))
    //     }
    //     const savedDrawerState = localStorage.getItem("drawerOpen");
    //     if (savedDrawerState) {
    //         setConfirmOpen(JSON.parse(savedDrawerState));
    //     }
    //     const interval = setInterval(() => {
    //         // Logic to refresh the drawer content
    //         console.log("Refreshing drawer content");
    //         getData()
    //         // You can add any state update or API call here to refresh the content
    //     }, 10000); // 5000 milliseconds = 5 seconds

    //     return () => clearInterval(interval); // Cleanup interval on component unmount
        
    // }, [])


    // useEffect(() => {
    //     if (confirmOpen) {
    //         const countdownInterval = setInterval(() => {
    //             setCountdown(prevCountdown => {
    //                 if (prevCountdown <= 1) {
    //                     clearInterval(countdownInterval);
    //                     return 0;
    //                 }
    //                 return prevCountdown - 1;
    //             });
    //         }, 1000);

    //         return () => clearInterval(countdownInterval);
    //     }
    // }, [confirmOpen]);


    const resetError = () => {
        setError('');
        setErrorMessage('');
    }

    const handleChannelNameChange = (e: any) => {
        resetError()
        setChannelName(e.target.value)
    }

    const handleDescriptionChange = (e: any) => {
        resetError()
        setDescription(e.target.value)
    }

    const onChange = async (newImage: any) => {
        // data for submitf
        resetError()
        // console.log('in account ' + imageList, addUpdateIndex);
        const file = newImage[0].file;

        setDialogOpen(true);
        
       // setBanner(newImage[0].url)

        // let uploaded = await fetch('/api/upload', {
        //     method: 'POST',
        //     headers: { 'content-type': file?.type || 'application/octet-stream' },
        //     body: file,
        // })
        // let result = await uploaded.json()
        setBanner('temp')
        //console.log('in acccount ' + JSON.stringify(result))
        setImage(newImage);
    }

    // const handleCopyClick = () => {
    //     navigator.clipboard.writeText(multisigAddress) // Write text to clipboard
    //         .then(() => {
    //             //console.log("Text copied to clipboard:", address);
    //             setToastOpen(true);
    //         })
    //         .catch(err => {
    //             console.error("Failed to copy text: ", err);
    //             // alert("Failed to copy text. Please try again.");
    //             setToastOpen(false)
    //         });
    // };

    const onSubmit = async () => {
        resetError()
        setInbalance(false)
        const scheme = Joi.object({
            banner: Joi.string().required().messages({
                'any.required': 'Banner is required'
            }),
            channelName: Joi.string().required()
            .max(80).pattern(new RegExp('^[a-zA-Z0-9 ]*$')).messages({
                'string.pattern.base': 'Channel name only allow alphanumeric characters and spaces',
                'string.max': 'Channel name should have a maximum length of 80 characters',
                'any.required': 'Channel name is required'
            }),
            description: Joi.string().required().max(250).messages({
                'string.max': 'Description should have a maximum length of 250 characters',
                'any.required': 'Description is required'
            }),
        })
        axios
              .post('/api/channel/checkname', { name: channelName })
              .then((res) => {
                console.log('in get list' + JSON.stringify(res.data.channels))
                if (res.data.channels.length > 0) {
                    setErrorMessage('channel name exists');
                    return;
                }
                const metadata = {banner, channelName, description}
                const validation = scheme.validate(metadata);
        
                if (validation.error) {
                   // console.log(validation.error)
                    setError(validation.error.details[0].path[0].toString() || '');
                    setErrorMessage(validation.error.details[0].message);
                    return;
                }
                // check channel name unique
                setConfirmOpen(true)
              })
              .catch((err) => console.log(err))

        const metadata = {banner, channelName, description}
        const validation = scheme.validate(metadata);

        if (validation.error) {
           // console.log(validation.error)
            setError(validation.error.details[0].path[0].toString() || '');
            setErrorMessage(validation.error.details[0].message);
            return;
        }
        //localStorage.setItem("drawerOpen", JSON.stringify(true));
    }

    const handleConfirm = async (amount: number) => {
        //console.log('multisig address', multisigAddress)
        let balance = await sui.getBalance({owner: multisigAddress})
        console.log('required balance', amount)
        if (parseInt(balance.totalBalance) < amount) {
            console.log('in balance', balance.totalBalance)
            
            setInbalance(true)
            return 
        }
        setError("");
        const credential = await get({
            publicKey: {
              challenge,
              timeout: 6000,
              userVerification: "required",
              rpId: RPID,
            },
        });
        // console.log('challenge', challenge)
        // console.log('userName', userName)
        const verifyRes = await fetch("/api/passkey/verify", {
            method: "POST",
            body: JSON.stringify({ credential }),
            headers: {
              "Content-Type": "application/json",
            },
        });
        let channelEvent = null
        if (verifyRes.ok) {
            setCreateChannelLoading(true)
            const file = image[0].file;
            let uploaded = await fetch('/api/upload', {
                method: 'POST',
                headers: { 'content-type': file?.type || 'application/octet-stream' },
                body: file,
            })
            let result = await uploaded.json()

            setBanner(result.url)
            let channel = {
                banner: result.url, 
                channelName: channelName, 
                description: description
            }
        
            let tx = await createChannel({
                multisigAddress: multisigAddress,
                coin_count: balance.coinObjectCount.toString(),
                name: channelName,
                channelFeeMIST: channelFeeMIST.toString(),
                suiUSDMIST: suiUSDMIST.toString(),
                description: description,
                avatar: result.url,
                protocol_destination: PROTOCOL_DESTINATION,
                keyPair: localSession.ephemeralKeyPair,
            })
            // channel 
            let channelEventTags = []
            channelEventTags.push(['tx_hash', tx.txDigest])
            channelEventTags.push(['channel_id', tx.channel.channel_id])
            channelEventTags.push(['owner', multisigAddress])
            channelEventTags.push(['channel_pool_id', tx.channel.channel_pool_id])
            channelEvent = await raven!.createOnChainEvent(Kind.ChannelCreation, channel, channelEventTags)
            let channelCreatedData = tx.channel
            let channelBody = {
                digest: tx.txDigest,
                owner: multisigAddress,
                pubkey: nostr.pub,
                event_id : channelEvent.id || '',
                current_address: user.wallet,
                banner:  result.url || '',
                channel_name: channelName,
                channel_description: description,
                channel_id: channelCreatedData.channel_id,
                channel_pool_id: channelCreatedData.channel_pool_id,
                package_id: SWALL_CHANNEL_PACKAGE_ID,
                interval_id: INTERVAL_OBJECT_ID,
                sui_usd_price_id: SUI_USD_PRICE_OBJECT_ID,
                channel_fee_id: CHANNEL_FEE_OBJECT_ID,
                price_mist: suiUSDMIST,
                created_at: new Date(),
                updated_at: new Date()
            }
            let channelDbRes = await fetchPost(`${API_HOST}${CHANNEL_MUTATEDB_API_ROUTE}`, channelBody)
            let channelKVBody = {
                channel: channelDbRes,
                multisigAddress: multisigAddress,
                eventID: channelEvent.id,
            }
            let channelKVRes = await fetchPost(`${API_HOST}${CHANNEL_MUTATEKV_API_ROUTE}`, channelKVBody)
            console.log('in channel kv', JSON.stringify(channelKVRes))

            // license
            let license = {
                channel_event_id: channelEvent.id,
                owner: multisigAddress,
                timestamp_ms: new Date().getTime(),
            }
            let licenseEventTags = []
            licenseEventTags.push(['tx_hash', tx.txDigest])
            licenseEventTags.push(['owner', multisigAddress])
            licenseEventTags.push(['license_id', tx.license.license_id])
            let licenseEvent = await raven!.createOnChainEvent(Kind.Text, license, licenseEventTags)
            let licenseCreatedData = tx.license
            let licenseBody = { 
                pubkey: nostr.pub,
                digest: tx.txDigest,
                channel_digest: tx.txDigest,
                current_address: user.wallet,
                owner: multisigAddress,
                event_id: licenseEvent.id || '',
                channel_event_id: channelEvent.id,
                license_id: licenseCreatedData.license_id,
                channel_pool_id: licenseCreatedData.channel_pool_id,
                license_meta_id: licenseCreatedData.license_meta_id,
                price: licenseCreatedData.price,
                type: LICENSE_TRANSACTION_TYPE.BUY,
                buy_protocol_fee: licenseCreatedData.buy_protocol_fee,
                buy_subject_fee: licenseCreatedData.buy_subject_fee,
                coefficient: licenseCreatedData.coefficient,
                timestamp_ms: licenseCreatedData.timestamp_ms,
                package_id: `${SWALL_CHANNEL_PACKAGE_ID}`,
                interval_id: `${INTERVAL_OBJECT_ID}`,
                created_at: new Date(),
                updated_at: new Date(),
                status: LICENSE_STATUS.ACTIVE
            }
            let licenseDbRes = await fetchPost(`${API_HOST}${LICENSE_BUY_MUTATEDB_API_ROUTE}`, licenseBody)
            let licenseKVBody = {
                license: licenseDbRes,
                multisigAddress: multisigAddress,
                channel_event_id: channelEvent.id,
            }
            let licenseKVRes = await fetchPost(`${API_HOST}${LICENSE_MUTATEKV_API_ROUTE}`, licenseKVBody)
            //console.log('in license kv', JSON.stringify(licenseKVRes))

            // member
            let memberBody = {
                pubkey: nostr.pub,
                current_address: user.wallet,
                multisig_address: multisigAddress,
                channel_event_id: channelEvent.id,
                status: 'ACTIVE',
                created_at: new Date(),
                updated_at: new Date()
            }
            let memberDbRes = await fetchPost(`${API_HOST}${MEMBER_JOIN_API_ROUTE}`, memberBody)
            let memberKVBody = {
                member: memberDbRes,
                multisigAddress: multisigAddress,
                channel_event_id: channelEvent.id,
            }
            let memberKVRes = await fetchPost(`${API_HOST}${MEMBER_MUTATEKV_API_ROUTE}`, memberKVBody)
            console.log('in member kv', JSON.stringify(memberKVRes))

            // total 
            let totalRes = {
                multisigAddress: multisigAddress
            }
            let memberTotal = await fetchPost(`${MEMBER_ADDRESS_OVERVIEW_PLUS_KV_API_ROUTE}`, totalRes)
            console.log(memberTotal)

            let licenseTotal = await fetchPost(`${LICENSE_ADDRESS_OVERVIEW_PLUS_KV_API_ROUTE}`, totalRes)
            console.log(licenseTotal)
            let channelReq = {
                licenseSUIPrice: 0,
                licenseUSDPrice: 0,
                channel: channelEvent.id
            }
            let memberChannelTotal = await fetchPost(`${MEMBER_CHANNEL_OVERVIEW_PLUS_KV_API_ROUTE}`, channelReq)
            console.log(memberChannelTotal)

            let licenseChannelTotal = await fetchPost(`${LICENSE_CHANNEL_OVERVIEW_PLUS_KV_API_ROUTE}`, channelReq)
            window.location.replace(`${CHANNEL_CONFIRM_ROUTE}/${channelEvent?.id}/${multisigAddress}`)
        } else {
            const { message } = await verifyRes.json();
            setError(message);
            setCreateChannelLoading(false)
            setConfirmOpen(false)
            alert(message)
        }
    }


    const handleCancel = () => {
        //localStorage.removeItem("drawerOpen");
        setConfirmOpen(false)
    }

    // if (isMobile) {
    //     return (
    //       <Drawer.Root open={openPopover} onOpenChange={setOpenPopover}>
    //         <div className="sm:hidden">{children}</div>
    //         <Drawer.Overlay className="fixed inset-0 z-40 bg-gray-100 bg-opacity-10 backdrop-blur" />
    //         <Drawer.Portal>
    //           <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 mt-24 rounded-t-[10px] border-t border-gray-200 bg-white">
    //             <div className="sticky top-0 z-20 flex w-full items-center justify-center rounded-t-[10px] bg-inherit">
    //               <div className="my-3 h-1 w-12 rounded-full bg-gray-300" />
    //             </div>
    //             <div className="flex min-h-[150px] w-full items-center justify-center overflow-hidden bg-white pb-8 align-middle shadow-xl">
    //               {content}
    //             </div>
    //           </Drawer.Content>
    //           <Drawer.Overlay />
    //         </Drawer.Portal>
    //       </Drawer.Root>
    //     );
    //   }
    // if (isCreating) {
    //     return (
    //         <div className="w-screen h-auto">
    //             <div className="text-violet-950 text-base font-normal font-default leading-tigh mt-4">Creating channel...</div>
    //         </div>
    //     )
    // }
    if (createChannelLoading) {
        return (
            <div className="w-screen h-auto">
                <div className="text-violet-950 text-base font-normal font-default leading-tigh mt-4">Creating channel...</div>
            </div>
        )
    }


    return (
        <div className="w-screen h-auto">
            <div className="flex justify-between items-center px-2 py-2">
                <div onClick={() => window.location.replace(`${CHANNEL_OVERVIEW_ROUTE}`)} className="text-sky w-5 h-5 ">
                    <ArrowLeftIcon/>
                </div>
                <div className="text-sky text-lg font-bold font-default leading-snug">Add Channel</div>
                <div className="text-sky text-sm font-bold font-default leading-snug"></div>
            </div>
            {/* <div className="bg-yellow h-40"></div> */}
            <div className="h-auto items-center w-full mt-2">
                {/* {croppedImage ? 
                (<div className="flex justify-center w-full">
                    <img className="h-40" src={croppedImage} alt="blab" />
                </div>): ( */}
                    <div className="w-full">
                        <ImageUploadingButton
                            types={['jpg', 'gif', 'png']}
                            maxSize={1024 * 1024}
                            value={image}
                            onChange={onChange}
                            image={image}
                            //     (newImage : any) => {
                            // setDialogOpen(true);
                            // setImage(newImage);
                            // setBanner(newImage[0].url)
                            // }
                        />
                    </div>
                {/* )
                } */}

 

            </div> 
            <div className="flex flex-col px-2">
                <div className="text-violet-950 text-sm font-normal font-default leading-tigh mt-4">Channel Name (Max. 80 characters) <span className="text-red-600">*</span></div>
                <input value={channelName} onChange={handleChannelNameChange} className="bg-zinc-500/30 rounded-xl w-full p-2 flex justify-center mt-2 focus:outline-none">
                </input>
                <div className="text-violet-950 text-sm font-normal font-default leading-tight mt-4">Description (Max. 250 characters) <span className="text-red-600">*</span></div>
                <textarea rows={4} id='description' value={description} onChange={handleDescriptionChange} className="bg-zinc-500/30 rounded-xl w-full p-2 flex justify-center mt-2 focus:outline-none">
                </textarea>
            </div>
            <div className="text-center text-red-600 mt-4">
                {errorMessage}
            </div>
            
            <div className="grid grid-cols-2 px-4 gap-x-2 mt-4">
                <div onClick={onSubmit} className="bg-sky rounded-xl py-3 w-full text-center">
                    <span className="text-white font-bold">Create</span>
                </div>
                <CreateChannelCountdownDrawer
                    isOpen={confirmOpen}
                    channelName={channelName}
                    inbalance={inbalance}
                    onClose={handleCancel}
                    onConfirm={handleConfirm}
                    initialCountdown={10} // Set initial countdown time
                />
                {/* <Drawer.Root dismissible={false} open={confirmOpen}>
                    <Drawer.Trigger>
                        <div onClick={onSubmit} className="bg-sky rounded-xl py-3 w-full">
                            <span className="text-white font-bold">Create</span>
                        </div>
                    </Drawer.Trigger>
                    <Drawer.Portal>
                        <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                        <Drawer.Title className="text-white">Payment</Drawer.Title>
                        <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0 px-5">
                            <div className="text-white text-xl font-bold font-default py-2">Payment confirm</div>
                            <div className="text-white text-base font-normal font-default">
                                Before proceeding, review the information to ensure everything is correct.
                            </div>
                            <div className="shadow-lg rounded-xl bg-white mt-4 px-4">
                                <div className="flex justify-between py-2 border-b border-zinc-500">
                                    <div className="text-zinc-500 text-sm font-normal font-default">Channel Name</div>
                                    <div className="text-violet-950 text-sm font-normal font-default">{channelName}</div>
                                </div>
                                <div className="flex justify-between py-2">
                                    <div className="text-zinc-500 text-sm font-normal font-default">Channel Price ≈ { Math.round(price * 2 * 100) / 100} USD</div>
                                    <div className="text-violet-950 text-sm font-normal font-default">2 SUI</div>
                                </div>
                                <div className="flex justify-between py-2">
                                    <div className="text-zinc-500 text-sm font-normal font-default">Network Fee ≈ { Math.round(price * 0.1 * 100) / 100} USD</div>
                                    <div className="text-violet-950 text-sm font-normal font-default">0.1 SUI</div>
                                </div>
                                <div className="flex justify-between py-2">
                                    <div className="text-zinc-500 text-sm font-normal font-default">Gas Fee ≈ { Math.round(price * 0.1 * 100) / 100} USD</div>
                                    <div className="text-violet-950 text-sm font-normal font-default">0.1 SUI</div>
                                </div>
                                <div className="flex justify-between py-2">
                                    <div className="text-zinc-500 text-sm font-bold font-default">Total Amount ≈ { Math.round(price *  2.2 * 100) / 100} USD</div>
                                    <div className="text-violet-950 text-sm font-normal font-default">2.2 SUI</div>
                                </div>
                            </div>
                            <div className="text-white text-lg font-bold mt-4">
                                Time remaining: {countdown} seconds
                            </div>
                            <div className="flex justify-between mt-4">
                                <button onClick={handleConfirm} className="bg-sky py-3 rounded-xl">
                                    <span className="font-bold text-white px-10">Confirm</span>
                                </button>
                                <button onClick={handleCancel} className="bg-white py-3 rounded-xl">
                                    <span className="font-bold text-purpple px-10">Cancel</span>
                                </button>
                            </div>
                        </Drawer.Content>
                    </Drawer.Portal>
                </Drawer.Root> */}
                
                <button onClick={() => window.location.replace(`${CHANNEL_OVERVIEW_ROUTE}`)} className="bg-white py-3 rounded-xl">
                    <span className="font-bold text-purpple px-10">Cancel</span>
                </button>
            </div>

        </div>
    )
})