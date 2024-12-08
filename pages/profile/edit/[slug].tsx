import { getNostrKV } from "client/nostr";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { CircularProgress } from '@mui/material';
import { profileAtom, ravenAtom } from 'atoms';
import { useAtom } from 'jotai';
import { RavenEvents } from 'raven/raven';
import React, { useEffect, useState } from 'react';
import { Profile } from 'types'
import ImageUploading from 'react-images-uploading'
import { generateUniqueKey } from 'utils/crypto';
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
    let existingProfile = await getProfileKV(multisigAddress)

    return { props: { multisigAddress, nostr: nostr, existingProfile: existingProfile } };
}

export default withZkLoginSessionRequired( ({session, multisigAddress, nostr, existingProfile} 
    : {session: any, multisigAddress: string, nostr: any, existingProfile: any}) => {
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
        }
        COUNTRIES.forEach((country: any) => {
            if (country.code == 'AL') {
                setCountry(country)
            }
        })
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
        let event = await raven?.updateProfile(metadata);
        let profile = {
            pubkey: nostr.pub,
            event_id: event!.id,
            current_address: user.wallet,
            multisig_address: multisigAddress,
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
        await createProfileKV(multisigAddress, profileRes)
        window.location.replace(`${PROFILE_DETAILS_ROUTE}/${multisigAddress}`)
    }

    if (loading) {
        return <div className="flex justify-center items-center"><CircularProgress/></div>
    }

    return (
    <div>
        <div className='flex justify-between items-center px-4 mt-2'>
            <div onClick={() => window.location.replace(`${PROFILE_DETAILS_ROUTE}/${multisigAddress}`)} className='text-sky w-5 h-5'><ArrowLeftIcon/></div>
            <div className='text-center text-sky text-lg font-bold font-default leading-snug'>Edit Profile</div>
            <img src={avatar} className='h-8 w-8 rounded-full'/>
        </div>
        <div className='bg-yellow w-full h-auto flex flex-col justify-center items-center gap-y-2 px-10 py-2 mt-2'>
            <div className='text-violet-950 text-xs font-normal font-default'>Already have a Nostr account?</div>
            <div onClick={() => window.location.href = `${NOSTR_IMPORT_ROUTE}`} className="w-full bg-sky h-atuo px-3.5 py-2.5 bg-sky-400 rounded-xl justify-center items-center inline-flex">
                <div className=" text-white text-base font-bold font-default">Import Nostr Account</div>
            </div>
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
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className='flex gap-x-2'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">Website</div>
                    </div>
                </div>
                <input value={website} onChange={handleWebsiteChange} 
                className="self-stretch px-3.5 py-2 bg-gray-200 text-base font-normal font-default
                items-center gap-2.5 rounded-xl inline-flex text-violet-950 outline-none" placeholder='Enter website'>
                </input>
            </div>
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
                    sx={{ width: 300, borderRadius: 2, padding: 1, backgroundColor: 'rgb(229 231 235 / var(--tw-bg-opacity))' }}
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
                            {option.label} ({option.code}) +{option.phone}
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
            <div className='flex justify-between w-full mb-5'>
                <button onClick={onSubmit} className="w-40 h-12 px-4 py-2.5 text-white bg-sky rounded-lg justify-center items-center gap-2.5 inline-flex hover:bg-sky/50">
                    <span className="Label text-center text-white text-base font-bold font-default">Edit</span>
                </button>
                <div className='group'>
                    <button onClick={() => window.location.replace(`${PROFILE_DETAILS_ROUTE}/${multisigAddress}`)} className="w-40 h-12 px-4 py-2.5 border-purpple border-2 rounded-lg justify-center items-center gap-2.5 inline-flex group-hover:border-purpple/50">
                        <div className="Label text-center text-purpple text-base font-bold font-default group-hover:text-purpple/50">Cancel</div>
                    </button>
                </div>
            </div>
        </div>
    </div>
    )

})


// interface CountryType {
//     code: string;
//     label: string;
//     phone: string;
//     suggested?: boolean;
// }
  // From https://bitbucket.org/atlassian/atlaskit-mk-2/raw/4ad0e56649c3e6c973e226b7efaeb28cb240ccb0/packages/core/select/src/data/countries.js
// const countries: readonly CountryType[] = [
//     { code: 'AD', label: 'Andorra', phone: '376' },
//     {
//       code: 'AE',
//       label: 'United Arab Emirates',
//       phone: '971',
//     },
//     { code: 'AF', label: 'Afghanistan', phone: '93' },
//     {
//       code: 'AG',
//       label: 'Antigua and Barbuda',
//       phone: '1-268',
//     },
//     { code: 'AI', label: 'Anguilla', phone: '1-264' },
//     { code: 'AL', label: 'Albania', phone: '355' },
//     { code: 'AM', label: 'Armenia', phone: '374' },
//     { code: 'AO', label: 'Angola', phone: '244' },
//     { code: 'AQ', label: 'Antarctica', phone: '672' },
//     { code: 'AR', label: 'Argentina', phone: '54' },
//     { code: 'AS', label: 'American Samoa', phone: '1-684' },
//     { code: 'AT', label: 'Austria', phone: '43' },
//     {
//       code: 'AU',
//       label: 'Australia',
//       phone: '61',
//       suggested: true,
//     },
//     { code: 'AW', label: 'Aruba', phone: '297' },
//     { code: 'AX', label: 'Alland Islands', phone: '358' },
//     { code: 'AZ', label: 'Azerbaijan', phone: '994' },
//     {
//       code: 'BA',
//       label: 'Bosnia and Herzegovina',
//       phone: '387',
//     },
//     { code: 'BB', label: 'Barbados', phone: '1-246' },
//     { code: 'BD', label: 'Bangladesh', phone: '880' },
//     { code: 'BE', label: 'Belgium', phone: '32' },
//     { code: 'BF', label: 'Burkina Faso', phone: '226' },
//     { code: 'BG', label: 'Bulgaria', phone: '359' },
//     { code: 'BH', label: 'Bahrain', phone: '973' },
//     { code: 'BI', label: 'Burundi', phone: '257' },
//     { code: 'BJ', label: 'Benin', phone: '229' },
//     { code: 'BL', label: 'Saint Barthelemy', phone: '590' },
//     { code: 'BM', label: 'Bermuda', phone: '1-441' },
//     { code: 'BN', label: 'Brunei Darussalam', phone: '673' },
//     { code: 'BO', label: 'Bolivia', phone: '591' },
//     { code: 'BR', label: 'Brazil', phone: '55' },
//     { code: 'BS', label: 'Bahamas', phone: '1-242' },
//     { code: 'BT', label: 'Bhutan', phone: '975' },
//     { code: 'BV', label: 'Bouvet Island', phone: '47' },
//     { code: 'BW', label: 'Botswana', phone: '267' },
//     { code: 'BY', label: 'Belarus', phone: '375' },
//     { code: 'BZ', label: 'Belize', phone: '501' },
//     {
//       code: 'CA',
//       label: 'Canada',
//       phone: '1',
//       suggested: true,
//     },
//     {
//       code: 'CC',
//       label: 'Cocos (Keeling) Islands',
//       phone: '61',
//     },
//     {
//       code: 'CD',
//       label: 'Congo, Democratic Republic of the',
//       phone: '243',
//     },
//     {
//       code: 'CF',
//       label: 'Central African Republic',
//       phone: '236',
//     },
//     {
//       code: 'CG',
//       label: 'Congo, Republic of the',
//       phone: '242',
//     },
//     { code: 'CH', label: 'Switzerland', phone: '41' },
//     { code: 'CI', label: "Cote d'Ivoire", phone: '225' },
//     { code: 'CK', label: 'Cook Islands', phone: '682' },
//     { code: 'CL', label: 'Chile', phone: '56' },
//     { code: 'CM', label: 'Cameroon', phone: '237' },
//     { code: 'CN', label: 'China', phone: '86' },
//     { code: 'CO', label: 'Colombia', phone: '57' },
//     { code: 'CR', label: 'Costa Rica', phone: '506' },
//     { code: 'CU', label: 'Cuba', phone: '53' },
//     { code: 'CV', label: 'Cape Verde', phone: '238' },
//     { code: 'CW', label: 'Curacao', phone: '599' },
//     { code: 'CX', label: 'Christmas Island', phone: '61' },
//     { code: 'CY', label: 'Cyprus', phone: '357' },
//     { code: 'CZ', label: 'Czech Republic', phone: '420' },
//     {
//       code: 'DE',
//       label: 'Germany',
//       phone: '49',
//       suggested: true,
//     },
//     { code: 'DJ', label: 'Djibouti', phone: '253' },
//     { code: 'DK', label: 'Denmark', phone: '45' },
//     { code: 'DM', label: 'Dominica', phone: '1-767' },
//     {
//       code: 'DO',
//       label: 'Dominican Republic',
//       phone: '1-809',
//     },
//     { code: 'DZ', label: 'Algeria', phone: '213' },
//     { code: 'EC', label: 'Ecuador', phone: '593' },
//     { code: 'EE', label: 'Estonia', phone: '372' },
//     { code: 'EG', label: 'Egypt', phone: '20' },
//     { code: 'EH', label: 'Western Sahara', phone: '212' },
//     { code: 'ER', label: 'Eritrea', phone: '291' },
//     { code: 'ES', label: 'Spain', phone: '34' },
//     { code: 'ET', label: 'Ethiopia', phone: '251' },
//     { code: 'FI', label: 'Finland', phone: '358' },
//     { code: 'FJ', label: 'Fiji', phone: '679' },
//     {
//       code: 'FK',
//       label: 'Falkland Islands (Malvinas)',
//       phone: '500',
//     },
//     {
//       code: 'FM',
//       label: 'Micronesia, Federated States of',
//       phone: '691',
//     },
//     { code: 'FO', label: 'Faroe Islands', phone: '298' },
//     {
//       code: 'FR',
//       label: 'France',
//       phone: '33',
//       suggested: true,
//     },
//     { code: 'GA', label: 'Gabon', phone: '241' },
//     { code: 'GB', label: 'United Kingdom', phone: '44' },
//     { code: 'GD', label: 'Grenada', phone: '1-473' },
//     { code: 'GE', label: 'Georgia', phone: '995' },
//     { code: 'GF', label: 'French Guiana', phone: '594' },
//     { code: 'GG', label: 'Guernsey', phone: '44' },
//     { code: 'GH', label: 'Ghana', phone: '233' },
//     { code: 'GI', label: 'Gibraltar', phone: '350' },
//     { code: 'GL', label: 'Greenland', phone: '299' },
//     { code: 'GM', label: 'Gambia', phone: '220' },
//     { code: 'GN', label: 'Guinea', phone: '224' },
//     { code: 'GP', label: 'Guadeloupe', phone: '590' },
//     { code: 'GQ', label: 'Equatorial Guinea', phone: '240' },
//     { code: 'GR', label: 'Greece', phone: '30' },
//     {
//       code: 'GS',
//       label: 'South Georgia and the South Sandwich Islands',
//       phone: '500',
//     },
//     { code: 'GT', label: 'Guatemala', phone: '502' },
//     { code: 'GU', label: 'Guam', phone: '1-671' },
//     { code: 'GW', label: 'Guinea-Bissau', phone: '245' },
//     { code: 'GY', label: 'Guyana', phone: '592' },
//     { code: 'HK', label: 'Hong Kong', phone: '852' },
//     {
//       code: 'HM',
//       label: 'Heard Island and McDonald Islands',
//       phone: '672',
//     },
//     { code: 'HN', label: 'Honduras', phone: '504' },
//     { code: 'HR', label: 'Croatia', phone: '385' },
//     { code: 'HT', label: 'Haiti', phone: '509' },
//     { code: 'HU', label: 'Hungary', phone: '36' },
//     { code: 'ID', label: 'Indonesia', phone: '62' },
//     { code: 'IE', label: 'Ireland', phone: '353' },
//     { code: 'IL', label: 'Israel', phone: '972' },
//     { code: 'IM', label: 'Isle of Man', phone: '44' },
//     { code: 'IN', label: 'India', phone: '91' },
//     {
//       code: 'IO',
//       label: 'British Indian Ocean Territory',
//       phone: '246',
//     },
//     { code: 'IQ', label: 'Iraq', phone: '964' },
//     {
//       code: 'IR',
//       label: 'Iran, Islamic Republic of',
//       phone: '98',
//     },
//     { code: 'IS', label: 'Iceland', phone: '354' },
//     { code: 'IT', label: 'Italy', phone: '39' },
//     { code: 'JE', label: 'Jersey', phone: '44' },
//     { code: 'JM', label: 'Jamaica', phone: '1-876' },
//     { code: 'JO', label: 'Jordan', phone: '962' },
//     {
//       code: 'JP',
//       label: 'Japan',
//       phone: '81',
//       suggested: true,
//     },
//     { code: 'KE', label: 'Kenya', phone: '254' },
//     { code: 'KG', label: 'Kyrgyzstan', phone: '996' },
//     { code: 'KH', label: 'Cambodia', phone: '855' },
//     { code: 'KI', label: 'Kiribati', phone: '686' },
//     { code: 'KM', label: 'Comoros', phone: '269' },
//     {
//       code: 'KN',
//       label: 'Saint Kitts and Nevis',
//       phone: '1-869',
//     },
//     {
//       code: 'KP',
//       label: "Korea, Democratic People's Republic of",
//       phone: '850',
//     },
//     { code: 'KR', label: 'Korea, Republic of', phone: '82' },
//     { code: 'KW', label: 'Kuwait', phone: '965' },
//     { code: 'KY', label: 'Cayman Islands', phone: '1-345' },
//     { code: 'KZ', label: 'Kazakhstan', phone: '7' },
//     {
//       code: 'LA',
//       label: "Lao People's Democratic Republic",
//       phone: '856',
//     },
//     { code: 'LB', label: 'Lebanon', phone: '961' },
//     { code: 'LC', label: 'Saint Lucia', phone: '1-758' },
//     { code: 'LI', label: 'Liechtenstein', phone: '423' },
//     { code: 'LK', label: 'Sri Lanka', phone: '94' },
//     { code: 'LR', label: 'Liberia', phone: '231' },
//     { code: 'LS', label: 'Lesotho', phone: '266' },
//     { code: 'LT', label: 'Lithuania', phone: '370' },
//     { code: 'LU', label: 'Luxembourg', phone: '352' },
//     { code: 'LV', label: 'Latvia', phone: '371' },
//     { code: 'LY', label: 'Libya', phone: '218' },
//     { code: 'MA', label: 'Morocco', phone: '212' },
//     { code: 'MC', label: 'Monaco', phone: '377' },
//     {
//       code: 'MD',
//       label: 'Moldova, Republic of',
//       phone: '373',
//     },
//     { code: 'ME', label: 'Montenegro', phone: '382' },
//     {
//       code: 'MF',
//       label: 'Saint Martin (French part)',
//       phone: '590',
//     },
//     { code: 'MG', label: 'Madagascar', phone: '261' },
//     { code: 'MH', label: 'Marshall Islands', phone: '692' },
//     {
//       code: 'MK',
//       label: 'Macedonia, the Former Yugoslav Republic of',
//       phone: '389',
//     },
//     { code: 'ML', label: 'Mali', phone: '223' },
//     { code: 'MM', label: 'Myanmar', phone: '95' },
//     { code: 'MN', label: 'Mongolia', phone: '976' },
//     { code: 'MO', label: 'Macao', phone: '853' },
//     {
//       code: 'MP',
//       label: 'Northern Mariana Islands',
//       phone: '1-670',
//     },
//     { code: 'MQ', label: 'Martinique', phone: '596' },
//     { code: 'MR', label: 'Mauritania', phone: '222' },
//     { code: 'MS', label: 'Montserrat', phone: '1-664' },
//     { code: 'MT', label: 'Malta', phone: '356' },
//     { code: 'MU', label: 'Mauritius', phone: '230' },
//     { code: 'MV', label: 'Maldives', phone: '960' },
//     { code: 'MW', label: 'Malawi', phone: '265' },
//     { code: 'MX', label: 'Mexico', phone: '52' },
//     { code: 'MY', label: 'Malaysia', phone: '60' },
//     { code: 'MZ', label: 'Mozambique', phone: '258' },
//     { code: 'NA', label: 'Namibia', phone: '264' },
//     { code: 'NC', label: 'New Caledonia', phone: '687' },
//     { code: 'NE', label: 'Niger', phone: '227' },
//     { code: 'NF', label: 'Norfolk Island', phone: '672' },
//     { code: 'NG', label: 'Nigeria', phone: '234' },
//     { code: 'NI', label: 'Nicaragua', phone: '505' },
//     { code: 'NL', label: 'Netherlands', phone: '31' },
//     { code: 'NO', label: 'Norway', phone: '47' },
//     { code: 'NP', label: 'Nepal', phone: '977' },
//     { code: 'NR', label: 'Nauru', phone: '674' },
//     { code: 'NU', label: 'Niue', phone: '683' },
//     { code: 'NZ', label: 'New Zealand', phone: '64' },
//     { code: 'OM', label: 'Oman', phone: '968' },
//     { code: 'PA', label: 'Panama', phone: '507' },
//     { code: 'PE', label: 'Peru', phone: '51' },
//     { code: 'PF', label: 'French Polynesia', phone: '689' },
//     { code: 'PG', label: 'Papua New Guinea', phone: '675' },
//     { code: 'PH', label: 'Philippines', phone: '63' },
//     { code: 'PK', label: 'Pakistan', phone: '92' },
//     { code: 'PL', label: 'Poland', phone: '48' },
//     {
//       code: 'PM',
//       label: 'Saint Pierre and Miquelon',
//       phone: '508',
//     },
//     { code: 'PN', label: 'Pitcairn', phone: '870' },
//     { code: 'PR', label: 'Puerto Rico', phone: '1' },
//     {
//       code: 'PS',
//       label: 'Palestine, State of',
//       phone: '970',
//     },
//     { code: 'PT', label: 'Portugal', phone: '351' },
//     { code: 'PW', label: 'Palau', phone: '680' },
//     { code: 'PY', label: 'Paraguay', phone: '595' },
//     { code: 'QA', label: 'Qatar', phone: '974' },
//     { code: 'RE', label: 'Reunion', phone: '262' },
//     { code: 'RO', label: 'Romania', phone: '40' },
//     { code: 'RS', label: 'Serbia', phone: '381' },
//     { code: 'RU', label: 'Russian Federation', phone: '7' },
//     { code: 'RW', label: 'Rwanda', phone: '250' },
//     { code: 'SA', label: 'Saudi Arabia', phone: '966' },
//     { code: 'SB', label: 'Solomon Islands', phone: '677' },
//     { code: 'SC', label: 'Seychelles', phone: '248' },
//     { code: 'SD', label: 'Sudan', phone: '249' },
//     { code: 'SE', label: 'Sweden', phone: '46' },
//     { code: 'SG', label: 'Singapore', phone: '65' },
//     { code: 'SH', label: 'Saint Helena', phone: '290' },
//     { code: 'SI', label: 'Slovenia', phone: '386' },
//     {
//       code: 'SJ',
//       label: 'Svalbard and Jan Mayen',
//       phone: '47',
//     },
//     { code: 'SK', label: 'Slovakia', phone: '421' },
//     { code: 'SL', label: 'Sierra Leone', phone: '232' },
//     { code: 'SM', label: 'San Marino', phone: '378' },
//     { code: 'SN', label: 'Senegal', phone: '221' },
//     { code: 'SO', label: 'Somalia', phone: '252' },
//     { code: 'SR', label: 'Suriname', phone: '597' },
//     { code: 'SS', label: 'South Sudan', phone: '211' },
//     {
//       code: 'ST',
//       label: 'Sao Tome and Principe',
//       phone: '239',
//     },
//     { code: 'SV', label: 'El Salvador', phone: '503' },
//     {
//       code: 'SX',
//       label: 'Sint Maarten (Dutch part)',
//       phone: '1-721',
//     },
//     {
//       code: 'SY',
//       label: 'Syrian Arab Republic',
//       phone: '963',
//     },
//     { code: 'SZ', label: 'Swaziland', phone: '268' },
//     {
//       code: 'TC',
//       label: 'Turks and Caicos Islands',
//       phone: '1-649',
//     },
//     { code: 'TD', label: 'Chad', phone: '235' },
//     {
//       code: 'TF',
//       label: 'French Southern Territories',
//       phone: '262',
//     },
//     { code: 'TG', label: 'Togo', phone: '228' },
//     { code: 'TH', label: 'Thailand', phone: '66' },
//     { code: 'TJ', label: 'Tajikistan', phone: '992' },
//     { code: 'TK', label: 'Tokelau', phone: '690' },
//     { code: 'TL', label: 'Timor-Leste', phone: '670' },
//     { code: 'TM', label: 'Turkmenistan', phone: '993' },
//     { code: 'TN', label: 'Tunisia', phone: '216' },
//     { code: 'TO', label: 'Tonga', phone: '676' },
//     { code: 'TR', label: 'Turkey', phone: '90' },
//     {
//       code: 'TT',
//       label: 'Trinidad and Tobago',
//       phone: '1-868',
//     },
//     { code: 'TV', label: 'Tuvalu', phone: '688' },
//     {
//       code: 'TW',
//       label: 'Taiwan',
//       phone: '886',
//     },
//     {
//       code: 'TZ',
//       label: 'United Republic of Tanzania',
//       phone: '255',
//     },
//     { code: 'UA', label: 'Ukraine', phone: '380' },
//     { code: 'UG', label: 'Uganda', phone: '256' },
//     {
//       code: 'US',
//       label: 'United States',
//       phone: '1',
//       suggested: true,
//     },
//     { code: 'UY', label: 'Uruguay', phone: '598' },
//     { code: 'UZ', label: 'Uzbekistan', phone: '998' },
//     {
//       code: 'VA',
//       label: 'Holy See (Vatican City State)',
//       phone: '379',
//     },
//     {
//       code: 'VC',
//       label: 'Saint Vincent and the Grenadines',
//       phone: '1-784',
//     },
//     { code: 'VE', label: 'Venezuela', phone: '58' },
//     {
//       code: 'VG',
//       label: 'British Virgin Islands',
//       phone: '1-284',
//     },
//     {
//       code: 'VI',
//       label: 'US Virgin Islands',
//       phone: '1-340',
//     },
//     { code: 'VN', label: 'Vietnam', phone: '84' },
//     { code: 'VU', label: 'Vanuatu', phone: '678' },
//     { code: 'WF', label: 'Wallis and Futuna', phone: '681' },
//     { code: 'WS', label: 'Samoa', phone: '685' },
//     { code: 'XK', label: 'Kosovo', phone: '383' },
//     { code: 'YE', label: 'Yemen', phone: '967' },
//     { code: 'YT', label: 'Mayotte', phone: '262' },
//     { code: 'ZA', label: 'South Africa', phone: '27' },
//     { code: 'ZM', label: 'Zambia', phone: '260' },
//     { code: 'ZW', label: 'Zimbabwe', phone: '263' },
// ];