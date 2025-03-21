import { ArrowLeftIcon, MinusCircleIcon, PlusCircleIcon } from "@heroicons/react/24/outline";
import { ravenAtom } from "atoms";
import useTranslation from "hooks/use-translation";
import Joi from "joi";
import { useAtom } from "jotai";
import React, { useEffect, useRef } from "react";
import { API_HOST, CHANNEL_ORACLE_CAP_OBJECT_ID, CHANNEL_ORACLE_OBJECT_ID, CHANNEL_PROTOCOL_FEE_OBJECT_ID, INTERVAL_OBJECT_ID, RPID, SWALL_CHANNEL_PACKAGE_ID, SWALL_COINS_PACKAGE_ID } from "lib/api/move";
import { useState } from "react";
import { CHANNEL_CONFIRM_ROUTE, CHANNEL_MUTATEDB_API_ROUTE, CHANNEL_MUTATEKV_API_ROUTE, 
    CHANNEL_OVERVIEW_ROUTE, LICENSE_MUTATEKV_API_ROUTE, 
    LICENSE_STATUS, LICENSE_TRANSACTION_TYPE, MEMBER_ADDRESS_OVERVIEW_PLUS_KV_API_ROUTE, 
    LICENSE_ADDRESS_OVERVIEW_PLUS_KV_API_ROUTE,
    LICENSE_CHANNEL_OVERVIEW_PLUS_KV_API_ROUTE,
    LICENSE_BUY_MUTATEDB_API_ROUTE,
    MEMBER_JOIN_API_ROUTE,
    MEMBER_MUTATEKV_API_ROUTE} from 'const';
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useChannelMutation } from "lib/hooks/api";
import { get } from "@github/webauthn-json";
import { sui } from 'lib/api/shinami';
import { GetServerSideProps } from "next";
import { fetchPost, getProfileKV } from "client";
import { Kind } from "nostr-tools";
import CreateChannelCountdownDrawer from "components/create-channel-countdown";
import Loading from "components/loading";
import ImageResizeDrawer from "~/components/image-resizer-drawer";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "~/components/ui/select"
import IconButton from "~/components/ui/icon-button";
import ChannelBannerPreview from "~/components/channel-banner-preview";
import { IoCloudUploadOutline } from "react-icons/io5";
import BottomNav from "~/components/nav/BottomNav";
import ShortPrimaryButton from "~/components/ui/short-primary-button";
import ShortSecondaryButton from "~/components/ui/short-secondary-button";


export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    let myAddress = slug
    let myProfile = null
    let myProfileRes = await getProfileKV(myAddress)
    if (myProfileRes) {
        myProfile = myProfileRes
    }
    //let nostr = await getNostrKV(myAddress)
    return { props: { myAddress, myProfile } };
}

export default withZkLoginSessionRequired( ({session, myAddress, myProfile } 
    : {session: any, myAddress: string, nostr: any, myProfile: any}) => {
    const {localSession, user} = session
    //const canvasRef = useRef<HTMLCanvasElement>(null);
    const [error, setError] = useState('');
    const [t,] = useTranslation();
    const [banner, setBanner] = useState('')
    const [channelName, setChannelName] = useState('')
    const [description, setDescription] = useState('')
    const [errorMessage, setErrorMessage] = useState('');
    const [inbalance, setInbalance] = useState(false)
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [raven] = useAtom(ravenAtom);
    const [challenge, setChallenge] = useState("");
    // const [suiUSDMIST, setSuiUSDMIST] = useState(0)
    const [channelFeeUSD, setChannelFeeUSD] = useState<number>(0)
    const [tokenUSDPriceMist, setTokenUSDPriceMist] = useState<number>(0)
    const [decimals, setDecimals] = useState<number>(0)
    const [paymentTokenMist, setPaymentTokenMist] = useState<number>(0)
    const [coinType, setCoinType] = useState<string>(`${SWALL_COINS_PACKAGE_ID}::sui_coin::SUI_COIN`)
    const {mutateAsync: createChannel, isPending: isCreating } = useChannelMutation(setErrorMessage)
    const [createChannelLoading, setCreateChannelLoading] = useState(false)
    const [resizeOpen, setResizeOpen] = useState(false)
    const [website, setWebsite] = useState('')
    const [socialLinks, setSocialLinks] = useState([{platform: '', url: ''}])
    const [previewOpen, setPreviewOpen] = useState(false)
    const [previewUrl, setPreviewUrl] = useState('')
    const imageRef = useRef<HTMLImageElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);


    useEffect(() => {
        const getData = async () => {
            let channelFeeData: any= await sui.getObject({
                id: CHANNEL_PROTOCOL_FEE_OBJECT_ID,
                options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
            })
            //console.log(channelFeeData.data?.content?.fields.price)
            let channelFeeUSD = channelFeeData.data?.content?.fields.price
            setChannelFeeUSD(Number(channelFeeUSD))
        }
        getData()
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

    const handleWebsiteChange = (e: any) => {
        resetError()
        setWebsite(e.target.value)
    }

    // const uploadResizedImage = useCallback(async (canvas: HTMLCanvasElement) => {
    //     try {
    //       // Convert canvas to blob
    //       const blob = await new Promise<Blob>((resolve) => {
    //         canvas.toBlob((blob) => {
    //           resolve(blob!);
    //         }, 'image/png'); // You can specify format here
    //       });
    
    //       // Create File object from blob
    //       const file = new File([blob], 'resized-image.png', { 
    //         type: 'image/png',
    //         lastModified: new Date().getTime()
    //       });
    
    //       // Upload using fetch
    //       const uploaded = await fetch('/api/upload', {
    //         method: 'POST',
    //         headers: { 'content-type': file.type },
    //         body: file,
    //       });
    
    //       const result = await uploaded.json();
    //       console.log('Upload result:', result);
    //       return result.url;
    //     } catch (error) {
    //       console.error('Error uploading resized image:', error);
    //       return '';
    //     }
    //   }, [canvasRef]);

    const onSubmit = async () => {
        resetError()
        setInbalance(false)
        const scheme = Joi.object({
            banner: Joi.string().required().messages({
                'any.required': 'Banner is required'
            }),
            // channelName: Joi.string().required()
            // .max(80).pattern(new RegExp('^[a-zA-Z0-9 ]*$')).messages({
            //     'string.pattern.base': 'Channel name only allow alphanumeric characters and spaces',
            //     'string.max': 'Channel name should have a maximum length of 80 characters',
            //     'any.required': 'Channel name is required'
            // }),
            channelName: Joi.any().custom((value, helpers) => {
                if (value.length > 0) {
                    const urlPattern = new RegExp('^[a-zA-Z0-9 ]*$');
                    if (!urlPattern.test(value)) {
                        return helpers.error('any.invalid');
                    }
                }
                if (value.length == 0) {
                    return helpers.error('any.required');
                }
                if (value.length > 80) {
                    return helpers.error('any.max');
                }
                return value;
            }).messages({
                'any.invalid': 'Channel name does not meet requirements. It should exclude special characters (e.g., !, @, #, $, %, ^, &, *)',
                'any.required': 'Channel name is required',
                'any.max': 'Channel name should have a maximum length of 80 characters'
            }),
            description: Joi.any().custom((value, helpers) => {    
                if (value.length > 250) {
                    return helpers.error('any.max');
                }
                if (value.length == 0) {
                    return helpers.error('any.empty');
                }
                return value;
            }).messages({
                'any.max': 'Description should have a maximum length of 250 characters',
                'any.empty': 'Description is required'
            }),
            website: Joi.any().custom((value, helpers) => {
                try {
                    new URL(value.trim())
                } catch (error) {
                    return helpers.error('any.invalid');
                }
                return value;
            }).messages({
                'any.invalid': 'Please enter a valid URL starting with http:// or https://.'
            }),
            // socialLinks: Joi.any().custom((value: any, helpers: any) => {
                
            //     value.forEach((v: any, index: any) => {
            //         console.log('in social links', v)
            //         if (v.platform.trim().length > 0) {
            //             console.log('in social links', v.url)
            //             try {
            //                 new URL(v.url.trim())
            //             } catch (error) {
            //                 console.log('in error', error)
            //                 return helpers.error('any.invalid');
                            
            //             }
            //         }
            //         if (v.platform.trim().length > 0 &&v.url.trim().length === 0) {
            //             console.log('in empty')
            //             return helpers.error('any.empty');
            //         }
            //     });
            //     return value;
            // }).messages({
            //     'any.invalid': 'Please enter a valid URL starting with http:// or https://.',
            //     'any.empty': 'Please enter a social link'
            // }),
        })
        let checkNameRes = await fetchPost('/api/channel/checkname', {name: channelName})    
       // console.log('in check name', checkNameRes)
        if (checkNameRes.length > 0) {
            setErrorMessage('A channel with this name already exists. Please choose a different name.');
            return;
        }

        const metadata = {banner, channelName, description, website }
        const validation = scheme.validate(metadata);

        if (validation.error) {
            console.log(validation.error)
            setError(validation.error.details[0].path[0].toString() || '');
            setErrorMessage(validation.error.details[0].message);
            return;
        }
        setConfirmOpen(true)
    }

    const handleConfirm = async () => {
        //console.log('multisig address', multisigAddress)
        let balance = await sui.getBalance({owner: myAddress, coinType: coinType})
        console.log('required balance', paymentTokenMist)
        console.log('coin type', coinType)
        console.log('balance', balance.totalBalance)
        if (parseInt(balance.totalBalance) < paymentTokenMist) {
            console.log('in balance', balance.totalBalance)
            setInbalance(true)
            return 
        }
        // const canvas = canvasRef.current;
        //     if (!canvas) {
        //         console.error('Canvas ref is null');
        //         return;
        //     }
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

            let channel = {
                banner: banner, 
                channelName: channelName, 
                description: description
            }
        
            let tx = await createChannel({
                multisigAddress: myAddress,
                coin_count: balance.coinObjectCount.toString(),
                name: channelName,
                description: description,
                avatar: banner,
                typeName: coinType,
                paymentTokenMist: paymentTokenMist.toString(),
                keyPair: localSession.ephemeralKeyPair,
            })
            let channelCreatedData = tx.channel
            // channel 
            let channelEventTags = []
            channelEventTags.push(['tx_hash', tx.txDigest])
            channelEventTags.push(['channel_id', tx.channel.channel_id])
            channelEventTags.push(['owner', myAddress])
            channelEventTags.push(['channel_pool_id', tx.channel.channel_pool_id])
            channelEvent = await raven!.createOnChainEvent(Kind.ChannelCreation, channel, channelEventTags)
            let channelBody = {
                digest: tx.txDigest,
                owner: myAddress,
                pubkey: myProfile.pubkey,
                event_id : channelEvent.id || '',
                current_address: user.wallet,
                banner: banner,
                channel_name: channelName,
                channel_description: description,
                website: website,
                social_links: JSON.stringify(socialLinks),
                channel_id: channelCreatedData.channel_id,
                channel_pool_id: channelCreatedData.channel_pool_id,
                channel_fee_id: CHANNEL_PROTOCOL_FEE_OBJECT_ID,
                interval_id: INTERVAL_OBJECT_ID,
                channel_oracle_id: CHANNEL_ORACLE_OBJECT_ID,
                channel_oracle_cap_id: CHANNEL_ORACLE_CAP_OBJECT_ID,
                channel_package_id: SWALL_CHANNEL_PACKAGE_ID,
                payment_token_type: coinType,
                price_token_mist: tokenUSDPriceMist.toString(),
                created_at: new Date(),
                updated_at: new Date()
            }
            let channelDbRes = await fetchPost(`${API_HOST}${CHANNEL_MUTATEDB_API_ROUTE}`, channelBody)
            let channelKVBody = {
                channel: channelDbRes,
                multisigAddress: myAddress,
                eventID: channelEvent.id,
            }
            let channelKVRes = await fetchPost(`${API_HOST}${CHANNEL_MUTATEKV_API_ROUTE}`, channelKVBody)
            console.log('in channel kv', JSON.stringify(channelKVRes))

            // license
            // let license = {
            //     channel_event_id: channelEvent.id,
            //     owner: myAddress,
            //     timestamp_ms: new Date().getTime(),
            // }
            // let licenseEventTags = []
            // licenseEventTags.push(['tx_hash', tx.txDigest])
            // licenseEventTags.push(['owner', myAddress])
            // licenseEventTags.push(['license_id', tx.license.license_id])
            // let licenseEvent = await raven!.createOnChainEvent(Kind.Text, license, licenseEventTags)
            let licenseCreatedData = tx.license
            let licenseBody = { 
                pubkey: myProfile.pubkey,
                digest: tx.txDigest,
                channel_digest: tx.txDigest,
                current_address: user.wallet,
                owner: myAddress,
                channel_event_id: channelEvent.id,
                channel_owner: myAddress,
                license_id: licenseCreatedData.license_id,
                channel_pool_id: licenseCreatedData.channel_pool_id,
                license_price_usd_token_mist: '0',
                payment_token_type: coinType,
                channel_oracle_id: CHANNEL_ORACLE_OBJECT_ID,
                channel_package_id: SWALL_CHANNEL_PACKAGE_ID,
                interval_id: INTERVAL_OBJECT_ID,
                type: LICENSE_TRANSACTION_TYPE.BUY,
                buy_protocol_fee: licenseCreatedData.buy_protocol_fee,
                buy_subject_fee: licenseCreatedData.buy_subject_fee,
                coefficient: licenseCreatedData.coefficient,
                timestamp_ms: licenseCreatedData.timestamp_ms,
                created_at: new Date(),
                updated_at: new Date(),
                status: LICENSE_STATUS.ACTIVE
            }
            let licenseDbRes = await fetchPost(`${API_HOST}${LICENSE_BUY_MUTATEDB_API_ROUTE}`, licenseBody)
            let licenseKVBody = {
                license: licenseDbRes,
                multisigAddress: myAddress,
                channel_event_id: channelEvent.id,
            }
            let licenseKVRes = await fetchPost(`${API_HOST}${LICENSE_MUTATEKV_API_ROUTE}`, licenseKVBody)
            console.log('in license kv', JSON.stringify(licenseKVRes))

            // member
            let memberBody = {
                pubkey: myProfile.pubkey,
                current_address: user.wallet,
                multisig_address: myAddress,
                channel_event_id: channelEvent.id,
                status: 'ACTIVE',
                created_at: new Date(),
                updated_at: new Date()
            }
            let memberDbRes = await fetchPost(`${API_HOST}${MEMBER_JOIN_API_ROUTE}`, memberBody)
            let memberKVBody = {
                member: memberDbRes,
                multisigAddress: myAddress,
                channel_event_id: channelEvent.id,
            }
            let memberKVRes = await fetchPost(`${API_HOST}${MEMBER_MUTATEKV_API_ROUTE}`, memberKVBody)
            console.log('in member kv', JSON.stringify(memberKVRes))

            // total 
            let totalRes = {
                multisigAddress: myAddress
            }
            let memberAddressStats = await fetchPost(`${MEMBER_ADDRESS_OVERVIEW_PLUS_KV_API_ROUTE}`, totalRes)
            console.log(memberAddressStats)

            let licenseAddressStats = await fetchPost(`${LICENSE_ADDRESS_OVERVIEW_PLUS_KV_API_ROUTE}`, totalRes)
            console.log(licenseAddressStats)
            let channelReq = {
                licenseTokenPrice: 0,
                licenseUSDPrice: 0,
                channel: channelEvent.id
            }
            let licenseChannelStats = await fetchPost(`${LICENSE_CHANNEL_OVERVIEW_PLUS_KV_API_ROUTE}`, channelReq)
            console.log(licenseChannelStats)
            window.location.replace(`${CHANNEL_CONFIRM_ROUTE}/${channelEvent?.id}/${myAddress}?coinType=${coinType}`)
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

    const handleSocialSelect = (platform: string, index: number) => {
        setSocialLinks(socialLinks.map((v, i) => i === index ? { ...v, platform: platform } : v))
    }

    const handleSocialUrlChange = (url: string, index: number) => {
        setSocialLinks(socialLinks.map((v, i) => i === index ? { ...v, url: url } : v))
    }

      // handle click event of the Remove button
    const handleRemoveClick = (index: number) => {
        const list = [...socialLinks];
        const remove = list.filter((_, indexFilter) => !(indexFilter === index));
        setSocialLinks(remove);
    };

    // handle click event of the Add button
    const handleAddClick = () => {
        setSocialLinks([...socialLinks, { platform: "", url: "" }]);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
    
        const reader = new FileReader();
        reader.onload = (e) => {
            const imageUrl = e.target?.result as string;
            setPreviewUrl(imageUrl);
            setPreviewOpen(true)
            // onImageLoad?.(imageUrl);
        };
    
        reader.readAsDataURL(file);
    };

    const onImageResultUrl = (url: string) => {
        setBanner(url)
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    if (createChannelLoading) {
        return (
            <Loading text="Creating channel..." />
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
            <div className="w-full flex justify-center items-center mt-2">
                <div className="w-[390px] h-auto bg-zinc-300">
                    {banner && (
                        <div className="relative w-[390px] h-[195px]">
                            <img
                            ref={imageRef}
                            src={banner}
                            alt="Preview"
                            className="w-full h-full object-cover cursor-crosshair"
                            />
                        </div>
                    )}
                </div>
            </div> 
            {banner && <div>
<<<<<<< HEAD
                <div onClick={() => setResizeOpen(true)} className="text-sky text-center mt-2 hover:cursor-pointer">Tip: Optimize Your Image</div>
=======
                <div onClick={() => setResizeOpen(true)} className="text-sky text-center mt-2 hover:cursor-pointer"> Tip: Optimize Your Image </div>
>>>>>>> develop
                <ImageResizeDrawer resizeOpen={resizeOpen} onOpenChange={() => setResizeOpen(false)}/>
            </div>}
            <div className="px-2 mt-2">
                <div className="flex flex-col">
                    <input id="channel-banner"
                    ref={fileInputRef}
                    type="file"
                    accept="image/png, image/svg+xml, image/jpeg, image/jpg"
                    onChange={handleFileChange}
                    className="hidden"
                    />
                    {banner ? (
                    <div onClick={() => fileInputRef.current?.click()} 
                        className="bg-zinc-500/30 rounded-xl w-full p-2 flex gap-x-2 justify-center items-center 
                        mt-2 hover:cursor-pointer">
                        <div className="text-violet-950"><IoCloudUploadOutline className="w-5 h-5" /></div>
                        <div className="text-violet-950 text-center text-sm">Update Channel Banner</div>
                    </div>
                    ) : (
                    <div onClick={() => fileInputRef.current?.click()} 
                        className="bg-zinc-500/30 rounded-xl w-full p-2 flex gap-x-2 justify-center items-center 
                        mt-2 hover:cursor-pointer">
                        <div className="text-violet-950"><IoCloudUploadOutline className="w-5 h-5" /></div>
                    <div className="text-violet-950 text-center text-sm">Upload Channel Banner</div>
                </div>)}
                <ChannelBannerPreview isOpen={previewOpen} onOpenChange={setPreviewOpen} 
                imagePreviewUrl={previewUrl} onImageResultUrl={onImageResultUrl}/>
                </div>
                <div className="text-xs font-normal font-default leading-none text-zinc-500 mt-1">Supported formats: SVG, PNG, or JPG (Max. 2 MB)</div>
            </div>
            
            <div className="flex flex-col px-2 gap-y-2 mt-4">
                <div className="">
                    <div className="text-violet-950 text-sm font-normal font-default leading-tight">Channel Name (Max. 80 characters) <span className="text-red-600">*</span></div>
                    <input value={channelName} onChange={handleChannelNameChange} className="rounded-lg w-full">
                    </input>
                </div>
                <div className="">
                    <div className="text-violet-950 text-sm font-normal font-default leading-tight mt-4">Description (Max. 250 characters) <span className="text-red-600">*</span></div>
                    <textarea rows={4} id='description' value={description} onChange={handleDescriptionChange} className="bg-zinc-500/30 rounded-xl w-full p-2 flex justify-center focus:outline-none">
                    </textarea>
                </div>
                <div className="">
                    <div className="text-violet-950 text-sm font-normal font-default leading-tight mt-4">Website</div>
                    <input value={website} onChange={handleWebsiteChange} className="rounded-lg w-full">
                    </input>
                </div>
                <div className="mt-4">
                    <div className="text-sm font-normal font-default leading-tight text-violet-950">
                        Social Links (Up to 8 Links Allowed)
                    </div>
                    <div className="mt-2 w-full">
                        {socialLinks.map((value, index) => (
                            <div className="w-full">
                                <div className="flex items-center w-full">
                                    <div>
                                        <Select value={value.platform} onValueChange={(value) => {
                                            handleSocialSelect(value, index)
                                        }}>
                                            <SelectTrigger className="w-[100px]">
                                                <SelectValue placeholder="Select"/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="DISCORD">Discord</SelectItem>
                                                <SelectItem value="X">X</SelectItem>
                                                <SelectItem value="TELEGRAM">Telegram</SelectItem>
<<<<<<< HEAD
                                                <SelectItem value="YouTube">YouTube</SelectItem>
=======
                                                {/* <SelectItem value="TWITTER">Twitter</SelectItem> */}
>>>>>>> develop
                                                <SelectItem value="TIKTOK">TikTok</SelectItem>
                                                <SelectItem value="INSTAGRAM">Instagram</SelectItem>
                                                <SelectItem value="REDDIT">Reddit</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="h-10 w-full ml-2">
                                        <input value={value.url} onChange={(e) => {
                                            handleSocialUrlChange(e.target.value, index)
                                        }}   className="bg-zinc-500/30 rounded-xl p-2 w-full focus:outline-none" />
                                    </div>
                                </div>
                                <div className="flex items-center gap-x-2">
                                    {socialLinks.length !== 1 && <div className="h-10 my-2">
                                        <IconButton onClick={() => handleRemoveClick(index)}>
                                            <MinusCircleIcon className="w-6 h-6 text-white" />
                                        </IconButton>
                                    </div>}
                                    {index === socialLinks.length - 1 && index < 7 && <div className="h-10 my-2">
                                        <IconButton onClick={handleAddClick}>
                                            <PlusCircleIcon className="w-6 h-6 text-white hover:cursor-pointer" />
                                        </IconButton>
                                    </div>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                {/* <div style={{ marginTop: 20 }}>{JSON.stringify(socialLinks)}</div> */}
            </div>
            <div className="text-red-600 mt-2 break-words px-2 font-default font-normal text-sm">
                {errorMessage}
            </div>
            
            <div className="flex justify-center gap-x-4 mt-4 pb-20">
                {/* <div onClick={onSubmit} className="bg-sky rounded-xl py-3 w-full text-center">
                    <span className="text-white font-bold">Create</span>
                </div> */}
                <ShortPrimaryButton onClick={onSubmit}>
                    <div className=" text-white text-center">Create</div>
                </ShortPrimaryButton>
                <CreateChannelCountdownDrawer
                    isOpen={confirmOpen}
                    channelName={channelName}
                    onClose={handleCancel}
                    onConfirm={handleConfirm}
                    initialCountdown={10} // Set initial countdown time
                    inbalance={inbalance}
                    onInBalanceChange={setInbalance}
                    channelFeeUSD={channelFeeUSD}
                    onTokenUSDPriceMistChange={setTokenUSDPriceMist}
                    onDecimalsChange={setDecimals}
                    onPaymentTokenMistChange={setPaymentTokenMist}
                    onCoinTypeChange={setCoinType}
                />
                <ShortSecondaryButton onClick={() => window.location.replace(`${CHANNEL_OVERVIEW_ROUTE}`)}>
                    <div className=" text-violet-950 text-center">Cancel</div>
                </ShortSecondaryButton>
                {/* <button onClick={() => window.location.replace(`${CHANNEL_OVERVIEW_ROUTE}`)} className="bg-white py-3 rounded-xl">
                    <span className="font-bold text-purpple px-10">Cancel</span>
                </button> */}
            </div>
            <BottomNav index={2} user={null}/>
        </div>
    )
})