import { useCallback, useEffect, useRef, useState } from "react"
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from "~/components/ui/drawer"
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";

const ChannelBannerPreview = ({
    isOpen,
    onOpenChange,
    imagePreviewUrl,
    onImageResultUrl
}: {
    isOpen: boolean,
    onOpenChange: (open: boolean) => void,
    imagePreviewUrl: string,
    onImageResultUrl: (url: string) => void
}) => {
    const imageRef = useRef<HTMLImageElement>(null);
    const drawerContentRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState({ x: 50, y: 0 });

    const handlePositionChange = useCallback((e: React.MouseEvent<HTMLImageElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        console.log(x)
        console.log(y)

        setPosition({
        x: Math.max(0, Math.min(100, x)),
        y: Math.max(0, Math.min(100, y))
        });
    }, []);

    const uploadResizedImage = async () => {
        if (!imageRef.current) {
            console.error('Image reference is not available.');
            return '';
        }

        try {
            // Create a canvas with the preview dimensions
            const canvas = document.createElement('canvas');
            canvas.width = 390;  // Preview width
            canvas.height = 195; // Preview height

            const ctx = canvas.getContext('2d');
            if (!ctx) {
                throw new Error('Could not get canvas context');
            }

            // Get the preview image
            const previewImg = imageRef.current;
            
            // Create a temporary image to get natural dimensions
            const tempImg = new Image();
            tempImg.src = imagePreviewUrl;
            await new Promise((resolve) => {
                tempImg.onload = resolve;
            });

            // Calculate crop dimensions based on object-cover and focus point
            const imgAspect = tempImg.naturalWidth / tempImg.naturalHeight;
            const canvasAspect = canvas.width / canvas.height;
            
            let sX = 0, sY = 0, sWidth = tempImg.naturalWidth, sHeight = tempImg.naturalHeight;
            
            if (imgAspect > canvasAspect) {
                // Image is wider - crop width
                sWidth = tempImg.naturalHeight * canvasAspect;
                sX = ((tempImg.naturalWidth - sWidth) * position.x) / 100;
            } else {
                // Image is taller - crop height
                sHeight = tempImg.naturalWidth / canvasAspect;
                sY = ((tempImg.naturalHeight - sHeight) * position.y) / 100;
            }

            // Draw the image with the calculated crop
            ctx.drawImage(
                tempImg,
                sX, sY, sWidth, sHeight,  // Source rectangle
                0, 0, canvas.width, canvas.height  // Destination rectangle
            );

            // Convert canvas to blob
            const blob = await new Promise<Blob>((resolve) => {
                canvas.toBlob((b) => {
                    resolve(b!);
                }, 'image/jpeg', 0.9);
            });
            
            
            
            const file = new File([blob], 'resized-image.png', { 
                type: blob.type,
                lastModified: new Date().getTime()
            });

            // Upload using fetch
            const uploaded = await fetch('/api/upload', {
                method: 'POST',
                headers: { 'content-type': file.type, 'path': 'channel' },
                body: file,
            });

            const result = await uploaded.json();
            console.log('Upload result:', result);
            return result.url;
        } catch (error) {
            console.error('Error uploading image:', error);
            return '';
        }
        // try {
        //   // Convert canvas to blob
        //   const blob = await new Promise<Blob>((resolve) => {
        //     canvas.toBlob((blob) => {
        //       resolve(blob!);
        //     }, 'image/png'); // You can specify format here
        //   });
    
        //   // Create File object from blob
        //   const file = new File([blob], 'resized-image.png', { 
        //     type: 'image/png',
        //     lastModified: new Date().getTime()
        //   });
    
        //   // Upload using fetch
        //   const uploaded = await fetch('/api/upload', {
        //     method: 'POST',
        //     headers: { 'content-type': file.type, 'path': 'channel' },
        //     body: file,
        //   });
    
        //   const result = await uploaded.json();
        //   console.log('Upload result:', result);
        //   return result.url;
        // } catch (error) {
        //   console.error('Error uploading resized image:', error);
        //   return '';
        // }
    }

    return (
        <Drawer open={isOpen} onOpenChange={onOpenChange}>
            <DrawerContent className="fixed inset-x-0 bottom-0 h-[100vh] bg-white">
                {/* Main container with flex column */}
                <div className="flex flex-col h-full">
                    {/* Fixed Header */}
                    <div className="flex-none bg-white z-10 border-b">
                        <DrawerHeader>
                            <DrawerTitle className="text-left text-violet-950 font-default">Banner Preview</DrawerTitle>
                            <DrawerDescription className="text-left text-violet-950 text-sm font-default">
                            This preview shows how your banner will appear on mobile devices.
                            </DrawerDescription>
                        </DrawerHeader>
                        {imagePreviewUrl && (
                                <div className="bg-white">
                                    <div className="flex justify-center items-center mb-4"> 
                                        <img 
                                            src={imagePreviewUrl} 
                                            ref={imageRef} 
                                            alt="channel banner preview" 
                                            className="w-[390px] h-[195px] object-cover"
                                            style={{
                                                objectPosition: `${position.x}% ${position.y}%`
                                            }}
                                        />
                                    </div>
                                </div>
                            )}
                    </div>
                    <DrawerHeader>
                        <DrawerTitle className="text-left text-violet-950">Resize and Set Focus</DrawerTitle>
                        <DrawerDescription className="text-left text-violet-950">
                        Click and drag the crosshair to set the focal point of your image.
                        </DrawerDescription>
                    </DrawerHeader>

                    {/* Scrollable Content */}
                    <div 
                        ref={drawerContentRef}
                        className="flex-1 overflow-y-auto"
                    >
                        <div className="p-4 space-y-4">
                            {/* Preview with fixed size */}
                            {/* {imagePreviewUrl && (
                                <div className="bg-white">
                                    <div className="flex justify-center items-center mb-4"> 
                                        <img 
                                            src={imagePreviewUrl} 
                                            ref={imageRef} 
                                            alt="channel banner preview" 
                                            className="w-[390px] h-[195px] object-cover"
                                            style={{
                                                objectPosition: `${position.x}% ${position.y}%`
                                            }}
                                        />
                                    </div>
                                </div>
                            )} */}

                            {/* Large preview for setting focus point */}
                            {imagePreviewUrl && (
                                <div className="relative w-full"> 
                                    <img 
                                        src={imagePreviewUrl} 
                                        alt="channel banner preview" 
                                        className="w-full h-full object-cover cursor-crosshair"
                                        style={{
                                            objectPosition: `${position.x}% ${position.y}%`
                                        }}
                                        onClick={handlePositionChange}
                                    />
                                    {/* Focus point indicator */}
                                    <div 
                                        className="absolute w-6 h-6 pointer-events-none"
                                        style={{
                                            left: `${position.x}%`,
                                            top: `${position.y}%`,
                                            transform: 'translate(-50%, -50%)'
                                        }}
                                    >
                                        <div className="absolute inset-0 border-4 border-sky rounded-full shadow-[0_0_0_2px_rgba(0,0,0,0.5)]" />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Fixed Footer */}
                    <div className="flex-none bg-white border-t">
                        <DrawerFooter>
                            <div className="flex justify-center gap-x-4 items-center">
                                {/* <button className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">
                                    Submit
                                </button> */}
                                <ShortPrimaryButton onClick={() => {
                                    uploadResizedImage().then((url) => {
                                        console.log('Uploaded image URL:', url);
                                        onImageResultUrl(url)
                                        onOpenChange(false)
                                    });
                                }}>
                                    <div className="text-white text-center">Save</div>
                                </ShortPrimaryButton>
                                <DrawerClose>
                                    {/* <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
                                        Cancel
                                    </button> */}
                                    <ShortSecondaryButton onClick={() => {}}>
                                        <div className="text-center text-violet-950">Cancel</div>
                                    </ShortSecondaryButton>
                                </DrawerClose>
                            </div>
                        </DrawerFooter>
                    </div>
                </div>
            </DrawerContent>
        </Drawer>
    );
};

export default ChannelBannerPreview