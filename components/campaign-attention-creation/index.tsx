import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import ImageUploading from 'react-images-uploading'
import { Fragment, useRef, useState } from "react"
import { ArrowUpTrayIcon } from "@heroicons/react/24/outline";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "~/components/ui/select"
import React from "react";
import { IoCloudUploadOutline } from "react-icons/io5";
import CampaignAttentionBannerPreview from "../campaign-attention-banner-preview";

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

export default function CampaignAttentionCreation({ CTAHeader, onCTAHeaderChange,
    CTADescription, onCTADescriptionChange, CTAButton, onCTAButtonChange, 
    destinationURL, onDestinationURLChange, banner, onBannerChange }
    : { CTAHeader: string, onCTAHeaderChange: (header: string) => void,
        CTADescription: string, onCTADescriptionChange: (description: string) => void, 
        CTAButton: string, onCTAButtonChange: (button: string) => void,
        destinationURL: string, onDestinationURLChange: (url: string) => void,
        banner: string, onBannerChange: (url: string) => void }) {
    const [image, setImage] = useState<any>([]);
    const imageRef = useRef<HTMLImageElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string>('');
    const [previewOpen, setPreviewOpen] = useState(false);
    //const [banner, setBanner] = useState<any>(null);

    // const onChange = async (newImage: any) => {
    //    // resetError()
    //     // console.log('in account ' + imageList, addUpdateIndex);
    //     const file = newImage[0].file;
    //    setImage(newImage);
    //    // setBanner('temp')
    //     onImageChange(newImage);
    // }

    const handleCTAButtonChange = (value: string) => {
       // console.log('in handleActionChange', event.target.value);
       // setCTAButton(event.target.value);
        onCTAButtonChange(value);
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
        onBannerChange(url)
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }
    
    return (
        <div className="px-2 pb-4">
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
            <div className="">
                <div className="text-violet-950 text-sm font-normal font-default">Upload Banner<span className='text-red-600'>*</span> (Max. 780 x 1100px)</div> 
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
                        <div className="text-violet-950 text-center text-sm">Update Banner</div>
                    </div>
                    ) : (
                    <div onClick={() => fileInputRef.current?.click()} 
                        className="bg-zinc-500/30 rounded-xl w-full p-2 flex gap-x-2 justify-center items-center 
                        mt-2 hover:cursor-pointer">
                        <div className="text-violet-950"><IoCloudUploadOutline className="w-5 h-5" /></div>
                        <div className="text-violet-950 text-center text-sm">Upload Banner</div>
                    </div>)}
                    <CampaignAttentionBannerPreview isOpen={previewOpen} onOpenChange={setPreviewOpen} 
                    imagePreviewUrl={previewUrl} onImageResultUrl={onImageResultUrl}/>
                </div>
                <div className="text-xs font-normal font-default leading-none text-zinc-500 mt-1">Supported formats: SVG, PNG, or JPG (Max. 2 MB)</div>
            </div>
            <div className="flex-col justify-start items-start inline-flex w-full mt-2">
                <div className="text-violet-950 text-sm font-normal font-default">CTA Header<span className='text-red-600'>*</span> (Max 30 Characters)</div>
                <input value={CTAHeader} onChange={handleCTAHeaderChange} 
                className="text-violet-950 text-base font-normal font-default" placeholder='Enter username'>
                </input>
            </div>
            <div className="flex-col justify-start items-start inline-flex w-full mt-2">
                <div className="text-violet-950 text-sm font-normal font-default">CTA Description<span className='text-red-600'>*</span> (Max 90 Characters)</div>
                <input value={CTADescription} onChange={handleCTADescriptionChange} 
                className="text-violet-950 text-base font-normal font-default" placeholder='Enter username'>
                </input>
            </div>
            <div className="mt-2">
                <div className="text-violet-950 text-sm font-normal font-default">CTA Button<span className='text-red-600'>*</span></div>
                <Select value={CTAButton} onValueChange={(value) => {
                    handleCTAButtonChange(value)
                }}>
                    <SelectTrigger className="w-full text-zinc-500">
                        <SelectValue placeholder=""/>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={'REDEEM'}>Redeem</SelectItem>
                        <SelectItem value={'VISIT'}>Visit</SelectItem>
                        <SelectItem value={'SHOP'}>Shop</SelectItem>
                        <SelectItem value={'BOOK'}>Book</SelectItem>
                        <SelectItem value={'SUBSCRIBE'}>Subscribe</SelectItem>
                        <SelectItem value={'WATCH'}>Watch</SelectItem>
                        <SelectItem value={'DOWNLOAD'}>Download</SelectItem>
                        <SelectItem value={'SIGNUP'}>Signup</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="flex-col justify-start items-start inline-flex w-full mt-2">
                <div className="text-violet-950 text-sm font-normal font-default">Destination URL<span className='text-red-600'>*</span></div>
                <input value={destinationURL} onChange={handleDestinationURLChange} 
                className="text-violet-950 text-base font-normal font-default" placeholder='Enter destination URL'>
                </input>
            </div>
        </div>
    )
}