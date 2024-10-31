import { getNostrKV } from "client/nostr";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { CircularProgress } from '@mui/material';
import { keysAtom, profileAtom, ravenAtom } from 'atoms';
import { useAtom } from 'jotai';
import { RavenEvents } from 'raven/raven';
import React, { useEffect, useState } from 'react';
import { Profile } from 'types'
import ImageUploading from 'react-images-uploading'
import { generateUniqueKey } from 'utils/crypto';
import Joi from 'joi';
//import useTranslation from 'hooks/use-translation';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { GetServerSideProps } from "next";
import useTranslation from "hooks/use-translation";
import { createProfileKV, getProfileKV } from "client";
import { NOSTR_IMPORT_ROUTE } from "const";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    // let redirectTo = ''
    // if ( context.query.redirectTo ) {
    //   redirectTo = context.query.redirectTo as string
    //   console.log('in redirect redirectTo ' + redirectTo)
    // }
    
    let multisigAddress = slug
    let existingProfile = await getProfileKV(multisigAddress)
    let nostr = await getNostrKV(slug)
    return { props: { multisigAddress, nostr: nostr, existingProfile: existingProfile } };
}

export default withZkLoginSessionRequired( ({session, multisigAddress, nostr, existingProfile} 
    : {session: any, multisigAddress: string, nostr: any, existingProfile: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [profile, setProfile] = useAtom(profileAtom);
    const [raven] = useAtom(ravenAtom);
    const [t,] = useTranslation();
    const [loading, setLoading] = useState(true)
    const [email, setEmail] = useState('')
    const [fullName, setFullName] = useState('')
    const [userName, setUserName] = useState('')
    const [website, setWebsite] = useState('')
    const [bio, setBio] = useState('')
    const [status, setStatus] = useState('')
    const [error, setError] = useState('');
    const [avatar, setAvatar] = useState('')
    const [images, setImages] = React.useState([]);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        console.log('in edit existingProfile', JSON.stringify(existingProfile))
        if (existingProfile) {
            setFullName(existingProfile.full_name)
            setUserName(existingProfile.user_name)
            setEmail(existingProfile.email)
            setWebsite(existingProfile.website)
            setStatus(existingProfile.status)
            setBio(existingProfile.bio)
            setAvatar(existingProfile.avatar)
        }
        setLoading(false)
    }, [existingProfile])

    // const handleProfileUpdate = (data: Profile[]) => {
    //     console.log('in profile handleProfileUpdate', data);
        
    //     const profile = data.find(x => x.creator === nostr.pubkey);
    //     if (profile) {
    //          setProfile(profile);
    //          setFullName(profile.fullName)
    //          setUserName(profile.userName)
    //          setEmail(profile.email)
    //          setWebsite(profile.website)
    //          setStatus(profile.status)
    //          setBio(profile.bio)
    //          setAvatar(profile.avatar)
    //     }
    //      setLoading(false)
    //  }
 
    //  useEffect(() => {
    //      raven?.removeListener(RavenEvents.ProfileUpdate, handleProfileUpdate);
    //      raven?.addListener(RavenEvents.ProfileUpdate, handleProfileUpdate);
    //     //  if (!profile) {
    //     //      setTimeout(() => setLoading(false), 2000)
    //     //  }
    //      return () => {
    //          raven?.removeListener(RavenEvents.ProfileUpdate, handleProfileUpdate);
    //          //setLoading(false)
    //      }
    //  }, [raven, profile]);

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
        }).messages({
            'string.uriCustomScheme': t('Website must be a valid uri with a scheme matching the https pattern')
        });
        const metadata = {fullName, userName, email, avatar}
        const validation = scheme.validate(metadata);

        if (validation.error) {
            console.log(validation.error)
            setError(validation.error.details[0].path[0].toString() || '');
            setErrorMessage(validation.error.details[0].message);
            return;
        }
        //setProfile(null)
        let code = generateUniqueKey(7)
        let reponse = await fetch('/api/profile/create', {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            },
            body: JSON.stringify({pubkey: nostr.pubkey, email: email, code: code}),
        })
        let result = await reponse.json()
        console.log('in account ' + JSON.stringify(result))
        let event = await raven?.updateProfile(metadata);

        let profile = {
            pubkey: nostr.pubkey,
            event_id: event!.id,
            ckb_address: multisigAddress,
            code: code,
            parent_code: '',
            full_name: fullName,
            user_name: userName,
            email: email,
            website: website,
            status: status,
            bio: bio,
            avatar: avatar,
            updated_at: new Date()
        }
        let updated = await fetch('/api/profile/create', {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            },
            body: JSON.stringify(profile),
        })
        let updatedReponse = await updated.json()
        await createProfileKV(multisigAddress, profile)
        //console.log('in account ' + JSON.stringify(profile))
        // Promise.all()
       // window.location.href = '/profile/details'
        //console.log('in account ' + JSON.stringify(profile))
        //window.location.href = '/profile/details'
    }

    if (loading) {
        return <div className="flex justify-center items-center"><CircularProgress/></div>
    }

    return (
    <div>
        <div className='flex justify-between items-center px-4 mt-2'>
            <div onClick={() => window.location.href = '/profile'} className='text-sky w-5 h-5'><ArrowLeftIcon/></div>
            <div className='text-center text-sky text-lg font-bold font-default leading-snug'>Edit Profile</div>
            <img src={avatar} className='h-8 w-8 rounded-full'/>
        </div>
        <div className='bg-yellow w-full h-auto flex flex-col justify-center items-center gap-y-2 px-10 py-2'>
            <div className='text-violet-950 text-xs font-normal font-default'>Already have a Nostr account?</div>
            <div onClick={() => window.location.href = `${NOSTR_IMPORT_ROUTE}`} className="w-full bg-sky h-atuo px-3.5 py-2.5 bg-sky-400 rounded-xl justify-center items-center inline-flex">
                <div className=" text-white text-base font-bold font-default">Import Nostr Account</div>
            </div>
        </div>
        <div className="w-full h-auto p-6 bg-white rounded-xl flex-col justify-start items-start gap-y-8 inline-flex">
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className='flex gap-x-2'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">Full Name</div>
                    </div>
                    <div className='text-red-600'>*</div>
                </div>
                <input value={fullName} onChange={handleFullNameChange} className="self-stretch h-11 px-3.5 py-7 bg-white shadow border border-sky justify-start items-center gap-2.5 rounded-xl inline-flex" placeholder='Enter full name'>
                </input>
            </div>
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className='flex gap-x-2'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">Username (Choose a short user handle)</div>
                    </div>
                    <div className='text-red-600'>*</div>
                </div>
                <input value={userName} onChange={handleUserNameChange} className="self-stretch h-11 px-3.5 py-7 bg-white shadow border border-sky justify-start items-center gap-2.5 rounded-xl inline-flex" placeholder='Enter username'>
                </input>
            </div>
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className='flex gap-x-2'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">Website</div>
                    </div>
                </div>
                <input value={website} onChange={handleWebsiteChange} className="self-stretch h-11 px-3.5 py-7 bg-white shadow border border-sky justify-start items-center gap-2.5 rounded-xl inline-flex" placeholder='https://www.mysite.com'>
                </input>
            </div>
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className='flex gap-x-2'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">Email</div>
                    </div>
                    <div className='text-red-600'>*</div>
                </div>
                <input value={email} onChange={handleEmailChange} className="self-stretch h-11 px-3.5 py-7 bg-white shadow border border-sky justify-start items-center gap-2.5 rounded-xl inline-flex" placeholder='Enter email'>
                </input>
            </div>
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className='flex gap-x-2'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">Status</div>
                    </div>
                    
                </div>
                <input value={status} onChange={handleStatusChange} className="self-stretch h-11 px-3.5 py-7 bg-white shadow border border-sky justify-start items-center gap-2.5 rounded-xl inline-flex" placeholder='Never give up'>
                </input>
            </div>
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className='flex gap-x-2'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">Bio</div>
                    </div>
                </div>
                <textarea rows={3} value={bio} onChange={handleBioChange} className="h-11 w-full px-3.5 py-7 bg-white border border-sky gap-2.5 rounded-lg" placeholder='Share a few words about yourself'>
                </textarea>
            </div>
            <div className="text-Grey text-xs font-normal font-default">Upload Profile Photo (Max. 600x600px)</div>
            <div className="h-auto justify-start items-center inline-flex w-full">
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
                        onImageRemove,
                        isDragging,
                        dragProps,
                    } : {imageList: any, onImageUpload: any, onImageUpdate: any, onImageRemove: any, isDragging: any, dragProps: any}) => (
                        <>
                            <div className="flex w-screen gap-x-4">
                                {imageList.length > 0 ? '': <img src={avatar} className="w-14 h-14 rounded-full"/>}
                                {imageList.map((image: any, index: any) => (
                                    <div key={index} className="flex gap-x-4 w-full">
                                        <img src={avatar} alt="" className='w-16 h-16 rounded-full'/>
                                        <button style={isDragging ? { color: 'red' } : undefined}
                                            className='className="h-auto px-4 bg-white rounded-lg shadow border border-sky justify-center items-center gap-2 flex w-full'
                                            onClick={() => onImageUpdate(index)}
                                            {...dragProps}>
                                            Update Photo
                                        </button>
                                        {/* <button style={isDragging ? { color: 'red' } : undefined}
                                            className='className="h-10 px-4 py-2.5 bg-white rounded-lg shadow border border-sky justify-center items-center gap-2 flex w-full'
                                            onClick={() => onImageRemove(index)}
                                            {...dragProps}>
                                            Remove Photo
                                        </button> */}
                                    </div>
                                ))}
                                {imageList.length == 0 &&   <button
                                                                style={isDragging ? { color: 'red' } : undefined}
                                                                className='className="h-auto px-4 bg-white rounded-lg shadow border border-sky justify-center items-center gap-2 flex w-full'
                                                                onClick={onImageUpload}
                                                                {...dragProps}>
                                                                Update Photo
                                                            </button>}
                                
                            </div> 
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
            <div className='text-red-600'>
                {errorMessage}
            </div>
            <div className='flex justify-between w-full mb-5'>
                <div onClick={onSubmit} className="w-40 h-12 px-4 py-2.5 text-white bg-sky rounded-lg justify-center items-center gap-2.5 inline-flex">
                    <div className="Label text-center text-white text-base font-bold font-default">Edit</div>
                </div>
                <div onClick={() => window.location.href = '/profile'} className="w-40 h-12 px-4 py-2.5 border-purpple border-2 rounded-lg justify-center items-center gap-2.5 inline-flex">
                    <div className="Label text-center text-purpple text-base font-bold font-['Roboto']">Cancel</div>
                </div>
            </div>
        </div>
    </div>
    )

})