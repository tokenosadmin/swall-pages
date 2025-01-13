import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import ImageUploading from 'react-images-uploading'
import { Fragment, useRef, useState } from "react"
import { ArrowUpTrayIcon } from "@heroicons/react/24/outline";
//import * as Select from "@radix-ui/react-select";
import Select, { SelectChangeEvent } from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import React from "react";
import { IoCloudUploadOutline } from "react-icons/io5";
import CampaignAdBannerPreview from "../campaign-ad-banner-preview";

const tabs = [
    {id: 0, name: 'YES'},
    {id: 1, name: 'NO'},
]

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
            <div className="text-violet-950 text-sm font-normal font-default leading-tight mt-4">Upload Ad Banner(Max. 780 x 1100px) <span className="text-red-600">*</span></div>
            <div className="text-zinc-500 text-sm font-normal font-default leading-tight">Supported formats: SVG, PNG, or JPG (Max. 2 MB)</div>
        </div>
        )}
      </ImageUploading>
    );
};

export default function CampaignAdCreation({ onImageChange, CTAHeader, onCTAHeaderChange,
    CTADescription, onCTADescriptionChange, CTAButton, onCTAButtonChange, 
    destinationURL, onDestinationURLChange, onAdCreationChange,
}
    : {onImageChange: (image: any) => void, CTAHeader: string, onCTAHeaderChange: (header: string) => void,
        CTADescription: string, onCTADescriptionChange: (description: string) => void, 
        CTAButton: string, onCTAButtonChange: (button: string) => void,
        destinationURL: string, onDestinationURLChange: (url: string) => void, 
        onAdCreationChange: (ad: any) => void,}) {
    const [activeIndex, setActiveIndex] = useState(0)
    const [image, setImage] = useState<any>([]);
    const imageRef = useRef<HTMLImageElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string>('');
    const [previewOpen, setPreviewOpen] = useState(false);
    const [banner, setBanner] = useState<any>(null);

    const onChange = async (newImage: any) => {
       // resetError()
        // console.log('in account ' + imageList, addUpdateIndex);
        const file = newImage[0].file;
       setImage(newImage);
       // setBanner('temp')
        onImageChange(newImage);
    }

    const handleCTAButtonChange = (event: SelectChangeEvent) => {
       // console.log('in handleActionChange', event.target.value);
       // setCTAButton(event.target.value);
        onCTAButtonChange(event.target.value);
    }

    const handleCTAHeaderChange = (event: any) => {
        //console.log('in handleCTAHeaderChange', event.target.value);
       // setCTAHeader(event.target.value);
        onCTAHeaderChange(event.target.value);
    }

    const handleCTADescriptionChange = (event: any) => {
       // console.log('in handleCTADescriptionChange', event.target.value);
       // setCTADescription(event.target.value);
        onCTADescriptionChange(event.target.value);
    }

    const handleDestinationURLChange = (event: any) => {
        //console.log('in handleDestinationURLChange', event.target.value);
       // setDestinationURL(event.target.value);
        onDestinationURLChange(event.target.value);
    }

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
    
    return (
        <>
            <TabGroup defaultIndex={activeIndex} className="mb-4">
                <div className="w-full">
                    <TabList className='grid grid-cols-2 bg-gray-200 mt-4 w-full rounded-lg'>
                        {tabs.map((tab) => (
                        <Tab as={Fragment} key={tab.id}>
                            {({ selected }) =>                         
                                <button className={ selected ? 'bg-sky text-white text-sm font-bold focus:outline-none px-4 py-1 rounded-lg' 
                                    : ' text-zinc-500 text-sm font-bold focus:outline-none px-4 py-1 leading-relaxed' }
                                    onClick={() => {
                                        onAdCreationChange(tab.id == 0)
                                        setActiveIndex(tab.id)
                                    }}
                                >
                                {tab.name}
                                </button>
                            }
                        </Tab>
                        ))}
                    </TabList>
                </div>
                <TabPanels className='pt-2'>
                    {tabs.map((tab) => (
                        <TabPanel key={tab.id}>
                            {tab.id == 0 && 
                                <>
                                    {/* <div className="h-auto items-center w-full mt-2">
                                        <div className="w-full">
                                            <ImageUploadingButton
                                                types={['jpg', 'gif', 'png']}
                                                maxSize={1024 * 1024}
                                                value={image}
                                                onChange={onChange}
                                                image={image}
                                            />
                                        </div>
                                   </div>  */}
                                    <div className="mt-2">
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
                                            <CampaignAdBannerPreview isOpen={previewOpen} onOpenChange={setPreviewOpen} 
                                            imagePreviewUrl={previewUrl} onImageResultUrl={onImageResultUrl}/>
                                        </div>
                                        <div className="text-xs font-normal font-default leading-none text-zinc-500 mt-1">Supported formats: SVG, PNG, or JPG (Max. 2 MB)</div>
                                    </div>
                                    <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full mt-2">
                                        <div className='flex gap-x-1'>
                                            <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                                                <div className="text-violet-950 text-xs font-normal font-default">CTA Header<span className='text-red-600'>*</span> (Max 30 Characters)</div>
                                            </div>
                                        </div>
                                        <input value={CTAHeader} onChange={handleCTAHeaderChange} 
                                        className="self-stretch px-3.5 py-3 bg-zinc-500/30 text-base font-normal font-default
                                        items-center gap-2.5 rounded-xl inline-flex text-violet-950 outline-none" placeholder='Enter username'>
                                        </input>
                                    </div>
                                    <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full mt-4">
                                        <div className='flex gap-x-1'>
                                            <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                                                <div className="text-violet-950 text-xs font-normal font-default">CTA Description<span className='text-red-600'>*</span> (Max 90 Characters)</div>
                                            </div>
                                        </div>
                                        <input value={CTADescription} onChange={handleCTADescriptionChange} 
                                        className="self-stretch px-3.5 py-3 bg-zinc-500/30 text-base font-normal font-default
                                        items-center gap-2.5 rounded-xl inline-flex text-violet-950 outline-none" placeholder='Enter username'>
                                        </input>
                                    </div>
                                    <div className="mt-4">
                                        <div className='flex gap-x-1'>
                                            <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                                                <div className="text-violet-950 text-xs font-normal font-default">CTA Button<span className='text-red-600'>*</span></div>
                                            </div>
                                        </div>
                                        <Select
                                            labelId="demo-simple-select-label"
                                            id="demo-simple-select"
                                            value={CTAButton}
                                            label="Select a action"
                                            onChange={handleCTAButtonChange}
                                            // sx={{ width: 300, borderRadius: 2, backgroundColor: 'rgb(229 231 235 / var(--tw-bg-opacity))' }}
                                            sx={{
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    border: 'none'
                                                },
                                                '&:focus': {
                                                    outline: 'none'
                                                },
                                                backgroundColor: 'rgb(113 113 122 / 0.3)',
                                                borderRadius: 3,
                                                width: '100%'
                                            }}
                                            >
                                            <MenuItem value={'REDEEM'}>Redeem</MenuItem>
                                            <MenuItem value={'VISIT'}>Visit</MenuItem>
                                            <MenuItem value={'SHOP'}>Shop</MenuItem>
                                            <MenuItem value={'BOOK'}>Book</MenuItem>
                                            <MenuItem value={'SUBSCRIBE'}>Subscribe</MenuItem>
                                            <MenuItem value={'WATCH'}>Watch</MenuItem>
                                            <MenuItem value={'DOWNLOAD'}>Download</MenuItem>
                                            <MenuItem value={'SIGNUP'}>Signup</MenuItem>
                                        </Select>
                                    </div>
                                    <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full mt-2">
                                        <div className='flex gap-x-1'>
                                            <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                                                <div className="text-violet-950 text-xs font-normal font-default">Destination URL<span className='text-red-600'>*</span></div>
                                            </div>
                                        </div>
                                        <input value={destinationURL} onChange={handleDestinationURLChange} 
                                        className="self-stretch px-3.5 py-3 bg-zinc-500/30 text-base font-normal font-default
                                        items-center gap-2.5 rounded-xl inline-flex text-violet-950 outline-none" placeholder='Enter username'>
                                        </input>
                                    </div>
                                </>
                            }
                            {tab.id == 1 && (
                                <div>
                                    {/* <ContactChannelsList multisigAddress={owner} /> */}
                                </div>
                            )}
                        </TabPanel>
                    ))}
                </TabPanels>
            </TabGroup>
        </>
    )
}