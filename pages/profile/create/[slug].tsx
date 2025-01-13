import { COUNTRIES, DEFAULT_AVATAR, NOSTR_IMPORT_ROUTE, PROFILE_CREATE_API_ROUTE, PROFILE_DETAILS_ROUTE } from "const"
import ImageUploading from 'react-images-uploading'
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { ArrowLeftIcon, PencilSquareIcon } from '@heroicons/react/24/outline';
import { useEffect, useState } from "react";
import Joi from 'joi';
import { createProfileKV, fetchPost, getPreProfileKV, getProfileKV } from "client";
import useTranslation  from "hooks/use-translation";
import { useAtom } from "jotai";
import { ravenAtom } from "atoms";
import { GetServerSideProps } from "next";
import { getNostrKV } from "client/nostr";
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import { useRouter } from "next/router";
import { LoadingDots } from "components/icons";
import Loading from "components/loading";
import LongPrimaryButton from "~/components/ui/long-primary-button";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    //console.log('slug ' + slug)
    let myAddress = slug
   // console.log('in profile create multisigAddress', multisigAddress)
    //let nostr = await getNostrKV(multisigAddress)
    let mainRes = await getPreProfileKV(myAddress)
    //console.log('in profile create mainRes', mainRes)
    let existingMain = null
    if (mainRes) {
       existingMain = mainRes
    }
    return { props: { myAddress: myAddress, existingMain: existingMain } };
}

export default withZkLoginSessionRequired( ({session, myAddress, existingMain} 
    : {session: any, myAddress: string, existingMain: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;

    const [email, setEmail] = useState('')
    const [fullName, setFullName] = useState('')
    const [userName, setUserName] = useState('')
    const [website, setWebsite] = useState('')
    const [bio, setBio] = useState('')
    const [raven] = useAtom(ravenAtom);
    const [status, setStatus] = useState('')
    const [error, setError] = useState('');
    const [avatar, setAvatar] = useState('')
    const [images, setImages] = useState([]);
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const [country, setCountry] = useState<any>(null);
    const [inputValue, setInputValue] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [t,] = useTranslation();

    const redirect = router.query.redirectTo as string
    const asPath = router.asPath;

    const handleSelectChange = (event: any, newValue: any) => {
        if (newValue) {
            setCountry(newValue);
            console.log('in handleSelectChange ' + (newValue.code))
        } else {
            setCountry(null)
            console.log('in handleSelectChange no value')
        }
    }

    const handleInputChange = (event: any, newInputValue: string) => {
        console.log('in handleInputChange ' + newInputValue)
        setInputValue(newInputValue)
    }

    useEffect(() => {
        //console.log('in profile create nostr', JSON.stringify(nostr))

        //console.log('in profile create useEffect existingMain', JSON.stringify(existingMain))
        if (existingMain) {
           // console.log('in profile create existingMain ' + JSON.stringify(existingMain))
            setFullName(existingMain.name)
            //setUserName(existingMain.email)
            if (existingMain.email) {
                const emailParts = existingMain.email.split('@');
                if (emailParts.length > 1) {
                    //console.log('in profile create emailParts ' + emailParts[0])
                    setUserName(emailParts[0]);
                }
            }
            setEmail(existingMain.email)
            setAvatar(existingMain.picture)
        }
        // TODO check keys exist and nostr pubkey and localstorage pubkey match
        setLoading(false)
    }, [existingMain])

    const resetError = () => {
        setError('');
        setErrorMessage('');
    }

    const handleFullNameChange = (e: any) => {
        resetError()
        setFullName(e.target.value)
    }

    const handleUserNameChange = (e: any) => {
        resetError()
        setUserName(e.target.value)
    }

    const handleEmailChange = (e: any) => {
        resetError()
        setEmail(e.target.value)
    }

    const handleWebsiteChange = (e: any) => {
        resetError()
        //console.log('in profile create handleWebsiteChange ' + e.target.value)
        setWebsite(e.target.value)
    }

    const handleStatusChange = (e: any) => {
        resetError()
        //console.log('in profile create handleStatusChange ' + e.target.value)
        setStatus(e.target.value)
    }

    const handleBioChange = (e: any) => {
        resetError()
       // console.log(e.target.value)
        setBio(e.target.value)
    }
        
    const onChange = async (imageList: any, addUpdateIndex: any) => {
            // data for submitf
        resetError()
        console.log('in account ' + imageList, addUpdateIndex);
        const file = imageList[0].file;

        let uploaded = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'content-type': file?.type || 'application/octet-stream' },
            body: file,
        })
        let result = await uploaded.json()
        setAvatar(result.url)
        console.log('in acccount ' + JSON.stringify(result))
        setImages(imageList);
    };
    
    const onSubmit = async () => {
        console.log('in profile create onSubmit ' + bio)
            resetError()
            const scheme = Joi.object({
                fullName: Joi.string().required().messages({
                    'any.required': 'full name is required'
                }),
                userName: Joi.string().required().messages({
                    'any.required': 'username is required'
                }),
                email: Joi.string().email({tlds: {allow: ['com', 'net']}}).messages({
                    'string.email': 'Invalid Email. must end with .com or .net'
                }),
                avatar: Joi.string().required().messages({
                    'any.required': 'avatar is required'
                }),
                bio: Joi.string().required().messages({
                    'any.required': 'About Me is required',
                    'string.empty': 'About Me cannot be empty'
                }),
                country: Joi.object().required().messages({
                    'any.required': 'country is required',
                    'object.base': 'Country or Region cannot be empty'
                })
            }).messages({
                'string.uriCustomScheme': t('Website must be a valid uri with a scheme matching the https pattern')
            });
            const metadata = {fullName, userName, email, avatar, country, bio}
            const validation = scheme.validate(metadata);
    
            if (validation.error) {
                console.log(validation.error)
                setError(validation.error.details[0].path[0].toString() || '');
                setErrorMessage(validation.error.details[0].message);
                return;
            }
            setIsCreating(true)
            let event = await raven?.updateProfile(metadata);
            console.log('in profile create event ' + JSON.stringify(country))
            let profile = {
                pubkey: event!.pubkey,
                event_id: event!.id,
                current_address: user.wallet,
                multisig_address: myAddress,
                country_code: country.code,
                full_name: fullName,
                user_name: userName,
                email: email,
                website: website,
                status: status,
                joined: new Date(),
                bio: bio,
                avatar: avatar,
            }
            let result = await fetchPost(PROFILE_CREATE_API_ROUTE, profile)
            // console.log('in profile create result ' + JSON.stringify(result))
            // console.log('in profile create result ' + JSON.stringify(result.error))
            if (result.error) {
                setError(result.error)
                setErrorMessage(result.error)
                return
            }
            await createProfileKV(myAddress, result)
            if (redirect && redirect.length > 0 && redirect !== asPath) { 
                router.push(`${redirect}`);
            } else {
                router.push(`${PROFILE_DETAILS_ROUTE}/${myAddress}`);
            }
    }
    
    if (loading) {
        return <Loading text="Loading profile..." />
    }
        
    return (
        <div>
            <div className='flex justify-between items-center px-4 mt-2'>
                {/* <div onClick={() => window.location.href = '/profile'} className='text-sky w-5 h-5'><ArrowLeftIcon/></div> */}
                <div></div>
                <div className='text-center text-sky text-lg font-bold font-default leading-tight'>Profile</div>
                <img src={avatar} className='h-8 w-8 rounded-full'/>
            </div>
            <div className='flex flex-col justify-center items-center mt-2'>
                <ImageUploading
                    acceptType={['jpg', 'gif', 'png']}
                    maxFileSize={1024 * 1024}
                    value={images}
                    onChange={onChange}
                    maxNumber={1}
                    dataURLKey={avatar}
                >
                    {({
                        imageList,
                        onImageUpload,
                        onImageUpdate,
                    } : {imageList: any, onImageUpload: any, onImageUpdate: any}) => (
                        <>
                            <div className="flex w-screen justify-center items-center">
                                {/* {imageList.length > 0 ? '': <img src={avatar} className="w-14 h-14 rounded-full"/>} */}
                                {imageList.map((image: any, index: any) => (
                                    <div key={index} className="flex justify-center items-center w-full">
                                            <img onClick={() => onImageUpdate(index)} src={avatar} alt="" className='w-20 h-20 rounded-full'/>
                                    </div>
                                ))}
                                {imageList.length == 0 && 
                                    <div onClick={onImageUpload} className='w-20 h-20 rounded-full bg-slate-200 flex justify-center items-center'>
                                        {avatar.length > 0 ? <img src={avatar} className="w-20 h-20 rounded-full"/> 
                                        : <PencilSquareIcon className="w-10 h-10 text-violet-950"></PencilSquareIcon>}
                                    </div>}
                                
                            </div> 
                            <div className='text-violet-950 text-sm font-normal font-default mt-2'>Upload Profile Photo <span className='text-red-600'>*</span> (Max. 600x600px)</div>
                            <div className='text-zinc-500 text-sm font-normal font-default leading-none mt-2'>Supported formats: SVG, PNG, or JPG (Up to 2 MB)</div>
                            {/* {({ imageList, onImageUpload, onImageRemoveAll, errors }) */}
                            {({ errors } : {errors: any}) => (
                                errors && <div>
                                    {errors.maxNumber && <span>Number of selected images exceed maxNumber</span>}
                                    {errors.acceptType && <span>Your selected file type is not allow</span>}
                                    {errors.maxFileSize && <span>Selected file size exceed maxFileSize</span>}
                                {/* {errors.resolution && <span>Selected file is not match your desired resolution</span>} */}
                                </div>
                            )}
                        </>
                    )} 
                </ImageUploading>
            </div>
            <div className="w-full h-auto px-2 py-4 bg-white rounded-xl flex-col justify-start items-start gap-y-4 inline-flex">
                <div className="flex-col justify-start items-start inline-flex w-full">
                    <div className="text-violet-950 text-sm font-normal font-default">Full Name <span className='text-red-600'>*</span></div>
                    <input value={fullName} onChange={handleFullNameChange} 
                    className="text-violet-950 text-base font-normal font-default" placeholder='Enter full name'>
                    </input>
                </div>
                <div className="flex-col justify-start items-start inline-flex w-full">
                    <div className="text-violet-950 text-sm font-normal font-default">Username (Choose a short user handle) <span className='text-red-600'>*</span></div>
                    <input value={userName} onChange={handleUserNameChange} 
                    className="text-violet-950 text-base font-normal font-default" placeholder='Enter username'>
                    </input>
                </div>

                <div className="flex-col justify-start items-start inline-flex w-full">
                    <div className="text-violet-950 text-sm font-normal font-default">Email <span className='text-red-600'>*</span></div>
                    <input value={email} onChange={handleEmailChange} 
                    className="text-violet-950 text-base font-normal font-default" placeholder='Enter email'>
                    </input>
                </div>
                <div className="flex-col justify-start items-start inline-flex w-full">
                    <div className="text-violet-950 text-sm font-normal font-default">Status <span className='text-red-600'>*</span></div>
                    <input value={status} onChange={handleStatusChange} 
                    className="text-violet-950 text-base font-normal font-default" placeholder='Enter status'>
                    </input>
                </div>
                <div className="flex-col justify-start items-start inline-flex w-full">
                    <div className="text-violet-950 text-sm font-normal font-default">About Me <span className='text-red-600'>*</span></div>
                    <textarea rows={5} value={bio} onChange={handleBioChange} 
                    className="w-full p-2 bg-zinc-500/30 text-base font-normal font-default
                    items-center gap-2.5 rounded-lg inline-flex text-violet-950 outline-none" placeholder='Share a few words about yourself'>
                    </textarea>
                </div>
                <div>
                    <div className="text-violet-950 text-sm font-normal font-default">Country or Region<span className='text-red-600'>*</span></div>
                    <Autocomplete
                        id="country-select"
                        sx={{
                            width: 260,
                            borderRadius: 3,
                            padding: 1,
                            backgroundColor: 'rgba(130.69, 130.69, 130.69, 0.30)',
                            outline: 'none',
                            '& .MuiInput-underline:before': {
                                borderBottom: 'none'
                            },
                            '& .MuiInput-underline:after': {
                                borderBottom: 'none'  
                            },
                            '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                                borderBottom: 'none'
                            }
                        }}
                        value={country}
                        onChange={handleSelectChange}
                        inputValue={inputValue}
                        onInputChange={handleInputChange}
                        options={COUNTRIES}
                        autoHighlight
                        getOptionLabel={(option) => option.label}
                        renderOption={(props, option) => {
                            const { key, ...optionProps } = props;
                            return (
                            <Box
                                key={key}
                                component="li"
                                sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                                {...optionProps}
                            >
                                <img
                                loading="lazy"
                                width="20"
                                srcSet={`https://flagcdn.com/w40/${option.code.toLowerCase()}.png 2x`}
                                src={`https://flagcdn.com/w20/${option.code.toLowerCase()}.png`}
                                alt=""
                                />
                                {option.label} 
                                {/* ({option.code}) +{option.phone} */}
                            </Box>
                            );
                        }}
                        renderInput={(params) => (
                            <TextField
                            {...params}
                            // label="Choose a country"
                            slotProps={{
                                htmlInput: {
                                ...params.inputProps,
                                autoComplete: 'new-password', // disable autocomplete and autofill
                                },
                            }}
                            variant="standard"
                            />
                        )}
                    />
                </div>
                <div className='text-red-600'>
                    {errorMessage}
                </div>
                <div className='flex justify-center w-full mb-5'>
                    {isCreating ? (
                        <LongPrimaryButton onClick={() => {}}>
                            <div className="text-center text-white text-base"><LoadingDots /></div>
                        </LongPrimaryButton>
                    ) : (
                        <LongPrimaryButton onClick={onSubmit}>
                            <div className="text-center text-white text-base">Create</div>
                        </LongPrimaryButton>
                    )}
                </div>
            </div>
        </div>
        )
})