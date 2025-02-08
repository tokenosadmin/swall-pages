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
import ImageResizeDrawer from "../image-resizer-drawer";
import { ScrollArea } from "../ui/scroll-area";

const CampaignAdBannerPreview = ({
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
    const [resizeOpen, setResizeOpen] = useState(false);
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
                        <ScrollArea className="[390px] h-[500px] rounded-md border">
                            <div className="space-y-4">
                                {imagePreviewUrl && (
                                    <div className="space-y-4">
                                        <div className="bg-white">
                                        <div className="flex justify-center items-center mb-4"> 
                                            <img 
                                                src={imagePreviewUrl} 
                                                ref={imageRef} 
                                                alt="campaign banner preview" 
                                                className="w-[390px] h-[550px] object-cover"
                                                style={{
                                                    objectPosition: `${position.x}% ${position.y}%`
                                                }}
                                            />
                                        </div>
                                    </div>
                                    {/* <div>
                                        <div onClick={() => {
                                            console.log('clicked')
                                            setResizeOpen(true)
                                            } } className="text-sky text-center mt-2 hover:cursor-pointer"> image not clear ?</div>
                                        <ImageResizeDrawer resizeOpen={resizeOpen} onOpenChange={() => setResizeOpen(false)}/>
                                    </div> */}
                                </div>
                                )}
                            </div>
                        </ScrollArea>
                    </div>
                    {/* Fixed Footer */}
                    <div className="bg-white fixed bottom-0 left-0 right-0 z-50">
                        <DrawerFooter>
                            <div className="flex justify-center gap-x-4 items-center">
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
                                    <ShortSecondaryButton onClick={() => onOpenChange(false)}>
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

export default CampaignAdBannerPreview