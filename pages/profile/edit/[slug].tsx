import { getNostrKV } from "client/nostr";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { CircularProgress } from '@mui/material';
import { profileAtom, ravenAtom } from 'atoms';
import { useAtom } from 'jotai';
import React, { useEffect, useState } from 'react';
import ImageUploading from 'react-images-uploading'
import Joi from 'joi';
//import useTranslation from 'hooks/use-translation';
import { ArrowLeftIcon, PencilSquareIcon } from '@heroicons/react/24/outline';
import { GetServerSideProps } from "next";
import useTranslation from "hooks/use-translation";
import { createProfileKV, fetchPost, getProfileKV } from "client";
import { COUNTRIES, NOSTR_IMPORT_ROUTE, PROFILE_CREATE_API_ROUTE, PROFILE_DETAILS_ROUTE } from "const";
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import { LoadingDots } from "components/icons";
import ShortSecondaryButton from "~/components/ui/short-secondary-button";
import LongPrimaryButton from "~/components/ui/long-primary-button";
import ShortPrimaryButton from "~/components/ui/short-primary-button";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    let myAddress = slug
    let nostr = await getNostrKV(slug)
    let existingProfile = await getProfileKV(myAddress)

    return { props: { myAddress, nostr: nostr, existingProfile: existingProfile } };
}

export default withZkLoginSessionRequired( ({session, myAddress, nostr, existingProfile} 
    : {session: any, myAddress: string, nostr: any, existingProfile: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [raven] = useAtom(ravenAtom);
    const [t,] = useTranslation();
    const [loading, setLoading] = useState(true)
    const [email, setEmail] = useState('')
    const [fullName, setFullName] = useState('')
    const [userName, setUserName] = useState('')
    const [website, setWebsite] = useState('')
    const [bio, setBio] = useState('')
    const [status, setStatus] = useState('')
    const [joined, setJoined] = useState('')
    const [error, setError] = useState('');
    const [avatar, setAvatar] = useState('')
    const [images, setImages] = React.useState([]);
    const [errorMessage, setErrorMessage] = useState('');
    const [country, setCountry] = useState<any>(null);
    const [inputValue, setInputValue] = useState('');
    const [isCreating, setIsCreating] = useState(false);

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
        //console.log('in edit existingProfile', JSON.stringify(existingProfile))
        if (existingProfile) {
            setFullName(existingProfile.full_name)
            setUserName(existingProfile.user_name)
            setEmail(existingProfile.email)
            setWebsite(existingProfile.website)
            setStatus(existingProfile.status)
            setJoined(existingProfile.joined)
            setBio(existingProfile.bio)
            setAvatar(existingProfile.avatar)
            setCountry(COUNTRIES.find((country: any) => country.code == existingProfile.country_code))
        }
        // COUNTRIES.forEach((country: any) => {
        //     if (country.code == 'AL') {
        //         setCountry(country)
        //     }
        // })
        setLoading(false)
    }, [existingProfile])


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
        setWebsite(e.target.value)
    }

    const handleStatusChange = (e: any) => {
        resetError()
        //console.log(e.target.value)
        setStatus(e.target.value)
    }

    const handleBioChange = (e: any) => {
        resetError()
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
        resetError()
        const scheme = Joi.object({
            fullName: Joi.string().required().messages({
                'any.required': 'full name is required',
                'string.empty': 'Full name cannot be empty'
            }),
            userName: Joi.string().required().messages({
                'any.required': 'username is required',
                'string.empty': 'Username cannot be empty'
            }),
            email: Joi.string().email({tlds: {allow: ['com', 'net']}}).messages({
                'string.email': 'Invalid Email. must end with .com or .net',
                'string.empty': 'Email cannot be empty'
            }),
            avatar: Joi.string().required().messages({
                'any.required': 'avatar is required',
                'string.empty': 'Avatar cannot be empty'
            }),
            bio: Joi.string().required().messages({
                'any.required': 'bio is required',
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
        let profile = {
            pubkey: nostr.pub,
            event_id: event!.id,
            current_address: user.wallet,
            multisig_address: myAddress,
            country_code: country.code,
            full_name: fullName,
            user_name: userName,
            email: email,
            website: website,
            status: status,
            bio: bio,
            avatar: avatar,
            joined: joined,
            updated_at: new Date(),
            created_at: existingProfile.created_at
        }
        //console.log('in profile edit ' + JSON.stringify(profile))
        let profileRes = await fetchPost(PROFILE_CREATE_API_ROUTE, profile)
        if (profileRes.error) {
            setError(profileRes.error)
            setErrorMessage(profileRes.error)
            return
        }
       // console.log('in profile edit profileRes ' + JSON.stringify(profileRes))
        await createProfileKV(myAddress, profileRes)
        window.location.replace(`${PROFILE_DETAILS_ROUTE}/${myAddress}`)
    }

    if (loading) {
        return <div className="flex justify-center items-center"><CircularProgress/></div>
    }

    return (
    <div>
        <div className='flex justify-between items-center px-4 mt-2'>
            <div onClick={() => window.location.replace(`${PROFILE_DETAILS_ROUTE}/${myAddress}`)} className='text-sky w-5 h-5'><ArrowLeftIcon/></div>
            <div className='text-center text-sky text-lg font-bold font-default leading-snug'>Edit Profile</div>
            <img src={avatar} className='h-8 w-8 rounded-full'/>
        </div>
        <div className='bg-yellow w-full h-auto flex flex-col justify-center items-center gap-y-2 px-10 py-2 mt-2'>
            <div className='text-violet-950 text-xs font-normal font-default'>Already have a Nostr account?</div>
            {/* <div onClick={() => window.location.href = `${NOSTR_IMPORT_ROUTE}`} className="w-full bg-sky h-atuo px-3.5 py-2.5 bg-sky-400 rounded-xl justify-center items-center inline-flex">
                <div className=" text-white text-base font-bold font-default">Import Nostr Account</div>
            </div> */}
            <LongPrimaryButton onClick={() => window.location.replace(`${NOSTR_IMPORT_ROUTE}/${myAddress}`)}>
                <div className="text-center text-white">Import Nostr Account</div>
            </LongPrimaryButton>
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
            {/* <div className='w-20 h-20 rounded-full bg-slate-200 flex justify-center items-center'>
                <PencilSquareIcon className="w-10 h-10 text-violet-950"></PencilSquareIcon>
            </div>
            <div className='text-violet-950 text-sm font-normal font-default'>Upload Profile Photo* (Max. 600x600px)</div>
            <div className='text-zinc-500 text-sm font-normal font-default leading-none'>Supported formats: SVG, PNG, or JPG (Up to 2 MB)</div> */}
        </div>
        <div className="w-full h-auto p-6 bg-white rounded-xl flex-col justify-start items-start gap-y-8 inline-flex">
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className='flex gap-x-1'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">Full Name</div>
                    </div>
                    <div className='text-red-600'>*</div>
                </div>
                <input value={fullName} onChange={handleFullNameChange} 
                className="self-stretch px-3.5 py-2 bg-gray-200 text-base font-normal font-default
                items-center gap-2.5 rounded-xl inline-flex text-violet-950 outline-none" placeholder='Enter full name'>
                </input>
            </div>
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className='flex gap-x-1'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">Username (Choose a short user handle)</div>
                    </div>
                    <div className='text-red-600'>*</div>
                </div>
                <input value={userName} onChange={handleUserNameChange} 
                className="self-stretch px-3.5 py-2 bg-gray-200 text-base font-normal font-default
                items-center gap-2.5 rounded-xl inline-flex text-violet-950 outline-none" placeholder='Enter username'>
                </input>
            </div>
            {/* <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className='flex gap-x-2'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">Website</div>
                    </div>
                </div>
                <input value={website} onChange={handleWebsiteChange} 
                className="self-stretch px-3.5 py-2 bg-gray-200 text-base font-normal font-default
                items-center gap-2.5 rounded-xl inline-flex text-violet-950 outline-none" placeholder='Enter website'>
                </input>
            </div> */}
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className='flex gap-x-1'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">Email</div>
                    </div>
                    <div className='text-red-600'>*</div>
                </div>
                <input value={email} onChange={handleEmailChange} 
                className="self-stretch px-3.5 py-2 bg-gray-200 text-base font-normal font-default
                items-center gap-2.5 rounded-xl inline-flex text-violet-950 outline-none" placeholder='Enter email'>
                </input>
            </div>
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className='flex gap-x-2'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">Status</div>
                    </div>
                    
                </div>
                <input value={status} onChange={handleStatusChange} 
                className="self-stretch px-3.5 py-2 bg-gray-200 text-base font-normal font-default
                items-center gap-2.5 rounded-xl inline-flex text-violet-950 outline-none" placeholder='Enter status'>
                </input>
            </div>
            <div className="flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className='flex gap-x-1'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">About Me</div>
                    </div>
                    <div className='text-red-600'>*</div>
                </div>
                <textarea rows={5} value={bio} onChange={handleBioChange} 
                className="w-full p-2 bg-gray-200 text-base font-normal font-default
                items-center gap-2.5 rounded-xl inline-flex text-violet-950 outline-none" placeholder='Share a few words about yourself'>
                </textarea>
            </div>
            <div>
                <div className='flex gap-x-1'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">Country or Region</div>
                    </div>
                    <div className='text-red-600'>*</div>
                </div>
                <Autocomplete
                    id="country-select"
                    sx={{
                        width: 300,
                        borderRadius: 3,
                        padding: 1,
                        backgroundColor: 'rgb(229 231 235)',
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
                            {/* {option.label} ({option.code}) +{option.phone} */}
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
            <div className='flex justify-center w-full mb-5 gap-x-4'>
                {isCreating ? (
                    // <button className="w-40 h-12 px-4 py-2.5 text-white bg-sky rounded-lg justify-center items-center gap-2.5 inline-flex hover:bg-sky/50">
                    //     <span className="Label text-center text-white text-base font-bold font-default"><LoadingDots /></span>
                    // </button>
                    <ShortPrimaryButton onClick={() => {}}>
                        <div className="text-center text-white"><LoadingDots /></div>
                    </ShortPrimaryButton>
                ) : (
                    // <button onClick={onSubmit} className="w-40 h-12 px-4 py-2.5 text-white bg-sky rounded-lg justify-center items-center gap-2.5 inline-flex hover:bg-sky/50">
                    //     <span className="Label text-center text-white text-base font-bold font-default">Save</span>
                    // </button>
                    <ShortPrimaryButton onClick={onSubmit}>
                        <div className="text-center text-base">Save</div>
                    </ShortPrimaryButton>
                )}
                <div className=''>
                    {/* <button onClick={() => window.location.replace(`${PROFILE_DETAILS_ROUTE}/${myAddress}`)} className="w-40 h-12 px-4 py-2.5 border-purpple border-2 rounded-lg justify-center items-center gap-2.5 inline-flex group-hover:border-purpple/50">
                        <div className="Label text-center text-purpple text-base font-bold font-default group-hover:text-purpple/50">Cancel</div>
                    </button> */}
                    <ShortSecondaryButton 
                    onClick={() => window.location.replace(`${PROFILE_DETAILS_ROUTE}/${myAddress}`)}>
                        <div className="text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </div>
        </div>
    </div>
    )

})
