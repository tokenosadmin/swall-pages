import { ArrowLeftCircleIcon, ArrowLeftIcon, ArrowUpTrayIcon, ClipboardDocumentIcon, InformationCircleIcon } from "@heroicons/react/24/outline";
import { keysAtom, ravenAtom } from "atoms";
import useTranslation from "hooks/use-translation";
import Joi from "joi";
import { useAtom } from "jotai";
import React, { useContext, useEffect, useMemo } from "react";
import { API_HOST, RPID } from "lib/api/move";
import { useState } from "react";
import ImageUploading from 'react-images-uploading'
import { Drawer } from "vaul";
import { CHANNEL_CREATE_KV_API_ROUTE, CHANNEL_MUTATEDB_API_ROUTE, CHANNEL_MUTATEKV_API_ROUTE, CHANNEL_OVERVIEW_ROUTE, CKB_SHANOON, LICENSE_CREATE_KV_API_ROUTE, LICENSE_MUTATEDB_API_ROUTE, LICENSE_MUTATEKV_API_ROUTE, MEMBER_MUTATEDB_API_ROUTE, SUI_MIST } from 'const';
import { cropImage } from "utils/crop";
import Cropper from "react-easy-crop";
import {
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
  } from "@mui/material";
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



const ImageUploadingButton = ({ value, onChange, types, maxSize, ...props } : {value: any, onChange: any, types: any, maxSize: any }) => {
    return (
      <ImageUploading value={value} onChange={onChange}>
        {({ onImageUpload, onImageUpdate, isDragging, dragProps, }) => (
        <div className="flex flex-col w-full">
            <div className="text-sky text-sm font-normal font-default leading-tight mt-4">Upload Channel Banner(Max. 1200x1200px) <span className="text-red-600">*</span> </div>
            <button
                style={isDragging ? { color: 'red' } : undefined}
                className='className="h-10 px-4 py-2.5 bg-white rounded-lg shadow border border-sky justify-center items-center gap-2 flex flex-col w-full mt-4'
                onClick={onImageUpload}
                {...dragProps}
            >
                <div className="flex items-center gap-x-2">
                    <div className="h-6 w-6 text-sky"><ArrowUpTrayIcon/></div>
                    <div className="text-base font-normal font-default leading-none text-sky">Upload Photo</div>
                </div>
                <div className="text-base font-normal font-default leading-none text-sky">SVG, PNG, or JPG (Max. 2 MB)</div>
            </button>
            </div>
        )}
      </ImageUploading>
    );
};

const ImageCropper = ({
    open,
    image,
    onComplete,
    containerStyle,
    ...props
  }: {open: any, image: any, onComplete: any, containerStyle: any}) => {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  
    return (
      <Dialog open={open} maxWidth="sm" fullWidth={true}>
        <DialogTitle>Crop Image</DialogTitle>
  
        <DialogContent>
          <div style={containerStyle}>
            <Cropper
              image={image}
              crop={crop}
              zoom={zoom}
              aspect={1}
              onCropChange={setCrop}
              onCropComplete={(_, croppedAreaPixels: any) => {
                setCroppedAreaPixels(croppedAreaPixels);
              }}
              onZoomChange={setZoom}
              {...props}
            />
          </div>
        </DialogContent>
  
        <DialogActions>
          <Button
            color="primary"
            onClick={() =>
              onComplete(cropImage(image, croppedAreaPixels, console.log))
            }
          >
            Finish
          </Button>
        </DialogActions>
      </Dialog>
    );
  };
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
    console.log('in channel create', JSON.stringify(nostr))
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
    const [images, setImages] = React.useState([]);
    const [errorMessage, setErrorMessage] = useState('');
    const [inbalance, setInbalance] = useState(false)
    const [cofirmOpen, setConfirmOpen] = useState(false)
    const [raven] = useAtom(ravenAtom);
    const [token, setToken] = useState('CKB')
    const [keys] = useAtom(keysAtom)
    const [toastOpen, setToastOpen] = useState(false)
    const [image, setImage] = useState<any>([]);
    const [croppedImage, setCroppedImage] = useState(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [price , setPrice] = useState(0)
    const router = useRouter()
    const [challenge, setChallenge] = useState("");
    const {mutateAsync: createChannel, isPending: isCreating } = useChannelMutation()
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);



    useEffect(() => {
        const getData = async () => {
            let API_HOST2 = 'https://api.binance.com'
            axios
            .get(`${API_HOST2}/api/v3/ticker/price`)
            .then((res) => {
                //console.log(JSON.stringify(res.data))
                if (res.data && res.data.length > 0) {
                    let pr = res.data.filter((p: any) => p.symbol === 'SUIUSDT')
                    //console.log(pr[0])
                    setPrice(pr[0].price)
                }
                // setPrice(res.data)
            })
            .catch((err) => console.log(err))
        }
        getData()
        //signer?.isConnected().then(res => console.log('joyid connected ' + res))
        //console.log('in channel create ' + JSON.stringify(signer!.con))
    }, [])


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

    const handleTokenChange = (e: any) => {
        resetError()
        console.log(e.target.value)
        setToken(e.target.value)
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

    const handleCopyClick = () => {
        navigator.clipboard.writeText(multisigAddress) // Write text to clipboard
            .then(() => {
                //console.log("Text copied to clipboard:", address);
                setToastOpen(true);
            })
            .catch(err => {
                console.error("Failed to copy text: ", err);
                // alert("Failed to copy text. Please try again.");
                setToastOpen(false)
            });
    };

    const onSubmit = async () => {
        resetError()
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

        // const metadata = {banner, channelName, description}
        // const validation = scheme.validate(metadata);

        // if (validation.error) {
        //    // console.log(validation.error)
        //     setError(validation.error.details[0].path[0].toString() || '');
        //     setErrorMessage(validation.error.details[0].message);
        //     return;
        // }
        // // check channel name unique
        // setConfirmOpen(true)
    }

    const handleConfirm = async () => {
        setInbalance(false)
        console.log('multisig address', multisigAddress)
        let balance = await sui.getBalance({owner: multisigAddress})
        if (parseInt(balance.totalBalance) < SUI_MIST * 2) {
            console.log('in balance', balance.totalBalance)
            console.log('required balance', SUI_MIST * 2)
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

        if (verifyRes.ok) {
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
                description: description,
                avatar: result.url,
                protocol_destination: '0xf91da7aa8d2236ef9d1939e92d18dd5af71a188801e01307d84d76768980ad5b',
                keyPair: localSession.ephemeralKeyPair,
            })
            // channel 
            let channelEventTags = []
            channelEventTags.push(['tx_hash', tx.txDigest])
            channelEventTags.push(['channel_id', tx.channel.channel_id])
            channelEventTags.push(['owner', multisigAddress])
            channelEventTags.push(['channel_pool_id', tx.channel.channel_pool_id])
            let channelEvent = await raven!.createOnChainEvent(Kind.ChannelCreation, channel, channelEventTags)
            let channelRes = tx.channel
            let channelBody = {
                digest: channelRes.digest,
                owner: multisigAddress,
                pubkey: nostr.pub,
                event_id : channelEvent.id || '',
                current_address: user.wallet,
                banner:  result.url || '',
                channel_name: channelName,
                channel_description: description,
                channel_id: channelRes.channel_id,
                channel_pool_id: channelRes.channel_pool_id,
                channel_meta_id: channelRes.channel_meta_id,
                package_id: channelRes.package_id,
                interval_id: channelRes.interval_id,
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
                price: 0,
                channel_id: tx.txDigest,
                owner: multisigAddress,
                timestamp_ms: new Date().getTime(),
            }
            let licenseEventTags = []
            licenseEventTags.push(['tx_hash', tx.txDigest])
            licenseEventTags.push(['owner', multisigAddress])
            licenseEventTags.push(['license_id', tx.license.license_id])
            let licenseEvent = await raven!.createOnChainEvent(Kind.ChannelCreation, license, licenseEventTags)
            let licenseRes = tx.license
            let licenseBody = { 
                pubkey: nostr.pub,
                digest: licenseRes.digest,
                current_address: user.wallet,
                owner: multisigAddress,
                event_id: licenseEvent.id || '',
                channel_event_id: licenseRes.channel_event_id,
                lower_budget_price: '0',
                higher_buget_price: '0',
                license_id: licenseRes.license_id,
                channel_pool_id: licenseRes.channel_pool_id,
                license_meta_id: licenseRes.license_meta_id,
                price: licenseRes.price,
                type: licenseRes.type,
                package_id: licenseRes.package_id,
                interval_id: licenseRes.interval_id,
                created_at: new Date(),
                updated_at: new Date(),
                status: "ACTIVE"
            }
            let licenseDbRes = await fetchPost(`${API_HOST}${LICENSE_MUTATEDB_API_ROUTE}`, licenseBody)
            let licenseKVBody = {
                license: licenseDbRes,
                multisigAddress: multisigAddress,
                eventID: licenseEvent.id,
            }
            let licenseKVRes = await fetchPost(`${API_HOST}${LICENSE_MUTATEKV_API_ROUTE}`, licenseKVBody)
            console.log('in license kv', JSON.stringify(licenseKVRes))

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
            let memberDbRes = await fetchPost(`${API_HOST}${MEMBER_MUTATEDB_API_ROUTE}`, memberBody)
            // create kv
            // let channelKVBody = {
            //     multisigAddress: multisigAddress,
            //     channelPoolID: channelRes.channel_pool_id,
            //     eventID: channelEvent.id,
            //     channel: channelBody,
            // }
            // let licenseKVBody = {
            //     multisigAddress: multisigAddress,
            //     licenseID: licenseRes.license_id,
            //     eventID: licenseEvent.id,
            //     license: licenseBody,
            // }
            //Promise.all([
                // fetch('/api/channel/upsert', {
                //     method: 'POST',
                //     headers: {
                //     'Content-Type': 'application/json',
                //     },
                //     body: JSON.stringify({
                //         tx_hash: tx.txDigest,
                //         pubkey: keys!.pub,
                //         event_id : event.id,
                //         ckb_address: multisigAddress,
                //         banner:  result.url,
                //         channel_name: channelName,
                //         channel_description: description,
                //         tx_status: 'PENDING',
                //         created_at: new Date(),
                //         updated_at: new Date()
                //     }),
                // }),
                // fetch('/api/member/upsert', {
                //     method: 'POST',
                //     headers: {
                //         'Content-Type': 'application/json',
                //         },
                //     body: JSON.stringify({
                //         pubkey: keys!.pub,
                //         ckb_address: multisigAddress,
                //         channel_event_id: event.id,
                //         status: 'ACTIVE',
                //         created_at: new Date(),
                //         updated_at: new Date()
                //     }),
                // }),
                // fetch(`${CHANNEL_CREATE_KV_API_ROUTE}`, {
                //     method: "POST",
                //     body: JSON.stringify({ channel, multisigAddress, txDigest: tx.txDigest }),
                //     headers: {
                //       "Content-Type": "application/json",
                //     },
                // }),
                // fetch(`${LICENSE_CREATE_KV_API_ROUTE}`, {
                //     method: "POST",
                //     body: JSON.stringify({ license, multisigAddress, txDigest: tx.txDigest }),
                //     headers: {
                //       "Content-Type": "application/json",
                //     },
                // })
                // raven!.createPaidChannel(signedEvent)
            // ]).then((res) => {
            //     console.log(JSON.stringify(res))
            // }).catch(err => {
            //     console.error(err)
            // })
            //let result = await reponse.json()

            //window.location.href = '/channel/mychannels'
        } else {
            const { message } = await verifyRes.json();
            setError(message);
        }
    }


    const handleInBalanceCancel = () => {
        setInbalance(false)
        setConfirmOpen(true)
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


    return (
        <div className="w-screen h-auto">
            <div className="flex justify-between items-center px-2 py-2">
                <div onClick={() => router.push(`${CHANNEL_OVERVIEW_ROUTE}`)} className="text-sky w-5 h-5 ">
                    <ArrowLeftIcon/>
                </div>
                <div className="text-sky text-lg font-bold font-default leading-snug">Add Channel</div>
                <div className="text-sky text-sm font-bold font-default leading-snug"></div>
            </div>
            {/* <div className="bg-yellow h-40"></div> */}
            <div className="h-auto items-center w-full">
                {croppedImage && 
                <div className="flex justify-center w-full">
                    <img className="h-40" src={croppedImage} alt="blab" />
                </div>
                }
                <div className="px-10 w-full">
                    <ImageUploadingButton
                        types={['jpg', 'gif', 'png']}
                        maxSize={1024 * 1024}
                        value={image}
                        onChange={onChange}
                        //     (newImage : any) => {
                        // setDialogOpen(true);
                        // setImage(newImage);
                        // setBanner(newImage[0].url)
                        // }
                    />
                </div>
                <ImageCropper
                    open={dialogOpen}
                    image={image.length > 0 && image[0].dataURL}
                    onComplete={(imagePromisse: any) => {
                    imagePromisse.then((image: any) => {
                        setCroppedImage(image);
                        setDialogOpen(false);
                    });
                    }}
                    containerStyle={{
                        position: "relative",
                        width: "100%",
                        height: 300,
                        background: "#333"
                    }}
                />
                    {/* <Drawer.Root open={dialogOpen} onOpenChange={setDialogOpen}>
                        <Drawer.Trigger>
                            <ImageUploadingButton
                                types={['jpg', 'gif', 'png']}
                                maxSize={1024 * 1024}
                                value={image}
                                onChange={(newImage : any) => {
                                setDialogOpen(true);
                                setImage(newImage);
                                }}
                            />
                        </Drawer.Trigger>
                        <Drawer.Portal>
                            <Drawer.Title>Crop Image</Drawer.Title>
                            <Drawer.Content className="bg-yellow">
                                <div className="relative w-full">
                                    <Cropper
                                    image={image}
                                    crop={crop}
                                    zoom={zoom}
                                    aspect={1}
                                    onCropChange={setCrop}
                                    onCropComplete={(_: any, croppedAreaPixels: any) => {
                                        setCroppedAreaPixels(croppedAreaPixels);
                                    }}
                                    onZoomChange={setZoom}
                                    // {...props}
                                    />
                                </div>
                                <div>
                                    <button
                                        color="primary"
                                        onClick={() => {
                                            setDialogOpen(false)
                                            cropImage(image, croppedAreaPixels, console.log)
                                        }
                                        
                                        }
                                    >
                                        Finish
                                    </button>
                                </div>
                            </Drawer.Content>
                        </Drawer.Portal>

                    </Drawer.Root> */}

            </div> 
            <div className="flex flex-col px-10">
                <div className="text-sky text-sm font-normal font-default leading-tigh mt-4">Channel Name (Max. 80 characters) <span className="text-red-600">*</span></div>
                <input value={channelName} onChange={handleChannelNameChange} className="border border-sky rounded-xl w-full p-2 flex justify-center mt-2">
                </input>
                <div className="text-sky text-sm font-normal font-default leading-tight mt-4">Description (Max. 250 characters) <span className="text-red-600">*</span></div>
                <input id='description' value={description} onChange={handleDescriptionChange} className="border border-sky rounded-xl w-full p-2 flex justify-center mt-2">
                </input>
            </div>
            <div className="text-center text-red-600 mt-4">
                {errorMessage}
            </div>
            
            <div className="grid grid-cols-2 px-4 gap-x-2 mt-4">
                <Drawer.Root dismissible={false} open={cofirmOpen}>
                    <Drawer.Trigger>
                        <div onClick={onSubmit} className="bg-sky rounded-xl py-3 w-full">
                            <span className="text-white font-bold">Create</span>
                        </div>
                    </Drawer.Trigger>
                    <Drawer.Portal>
                        <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                        <Drawer.Title className="text-white">Payment</Drawer.Title>
                        <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                            <div className="text-white text-xl font-bold font-default p-2">Payment confirm</div>
                            {/* <div className="flex justify-between text-white text-sm font-normal font-default px-10">
                                <div>Storage</div>
                                <div>{price * 160} USD</div>
                            </div> */}
                            <div className="flex justify-between text-white text-base font-bold font-default px-10">
                                <div>Network Fee</div>
                                <div>{price * 2} USD</div>
                            </div>
                            {/* <div className="flex justify-between text-white text-base font-bold font-default px-10">
                                <div>Total Amout</div>
                                <div>{price * (160 + 40)} USD</div>
                            </div> */}
                            <div className="bg-white w-40 mx-auto rounded-xl text-center mt-4">
                                <div className="text-purpple">Select a Token</div>
                                <select value={token} onChange={handleTokenChange} className="bg-white rounded-xl focus:outline-none">
                                    <option value='sui'>SUI</option>
                                </select>
                            </div>
                            <div className="px-10 mt-4 text-white">To create a new channel, there is a fee of {price * 2} USD. Please confirm your payment to complete the process and activate your channel.</div>
                            <div className="flex justify-around mt-4">
                                {/* <button className="bg-sky py-3 rounded-xl">
                                    <span className="font-bold text-white px-10">Confirm</span>
                                </button> */}
                                <Drawer.Root dismissible={false} open={inbalance}>
                                    <Drawer.Trigger>
                                        <button onClick={handleConfirm} className="bg-sky py-3 rounded-xl">
                                            <span className="font-bold text-white px-10">Confirm</span>
                                        </button>
                                    </Drawer.Trigger>
                                    <Drawer.Portal>
                                        <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                                        <Drawer.Title className="text-white">Payment</Drawer.Title>
                                            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                                            <div className="text-white text-xl font-bold font-default p-2">Payment confirm</div>
                                            {/* <div className="flex justify-between text-white text-sm font-normal font-default px-10">
                                                <div>Storage</div>
                                                <div>160 CKB</div>
                                            </div> */}
                                            <div className="flex justify-between text-white text-base font-bold font-default px-10">
                                                <div>Network Fee</div>
                                                <div>{price * 2} USD</div>
                                            </div>
                                            {/* <div className="flex justify-between text-white text-base font-bold font-default px-10">
                                                <div>Total Amout</div>
                                                <div>200 CKB</div>
                                            </div> */}
                                            <div className="bg-white w-40 mx-auto rounded-xl text-center mt-4">
                                                <div className="text-purpple">Select a Token</div>
                                                <select disabled value={token} onChange={handleTokenChange} className="bg-white rounded-xl focus:outline-none">
                                                    <option value='sui'>SUI</option>                                               </select>
                                            </div>
                                            <div className="px-10 mt-4 text-white">To create a new channel, there is a fee of {price * 2} USD. Please confirm your payment to complete the process and activate your channel.</div>
                                            <div className="px-10 mt-4 text-yellow">Insufficient Balance</div>
                                            <div className="flex justify-around mt-4">
                                                <button onClick={() => router.push('/wallet')} className="bg-sky py-3 rounded-xl">
                                                    <span className="font-bold text-white px-10">Go To Wallet</span>
                                                </button>
                                                <button onClick={handleInBalanceCancel} className="bg-white py-3 rounded-xl">
                                                    <span className="font-bold text-purpple px-10">Cancel</span>
                                                </button>
                                            </div>
                                            </Drawer.Content>
                                    </Drawer.Portal>
                                </Drawer.Root>
                                <button onClick={() => setConfirmOpen(false)} className="bg-white py-3 rounded-xl">
                                    <span className="font-bold text-purpple px-10">Cancel</span>
                                </button>
                            </div>
                        </Drawer.Content>
                    </Drawer.Portal>
                </Drawer.Root>
                {/* <button className="border-2 border-purpple rounded-xl py-3">
                    <span className="py-3">Cancel</span>
                </button> */}
                <button onClick={() => router.back()} className="bg-white py-3 rounded-xl">
                    <span className="font-bold text-purpple px-10">Cancel</span>
                </button>
            </div>

        </div>
    )
})