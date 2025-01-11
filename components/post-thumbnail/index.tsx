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
import { IoIosCloseCircle, IoMdSend } from "react-icons/io";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";
import { ravenAtom } from "atoms";
import { useAtom } from "jotai";
import { POST_MUTATE_API_ROUTE } from "~/const";

const PostThumbnail = ({
    isOpen,
    onOpenChange,
    imagePreviewUrl,
    onSubmit,
    message,
    onMessageChange
}: {
    isOpen: boolean,
    onOpenChange: (open: boolean) => void,
    imagePreviewUrl: string,
    onSubmit: () => void,
    message: string,
    onMessageChange: (message: string) => void,
}) => {
    const imageRef = useRef<HTMLImageElement>(null);

    const onCancel = () => {
        onOpenChange(false)
       // onImageResultUrl('')
    }


    return (
        <Drawer open={isOpen} onOpenChange={onOpenChange}>
            <DrawerContent className="fixed inset-x-0 bottom-0 h-[100vh] bg-white">
                {/* Main container with flex column */}
                <div className="flex flex-col h-full w-full">
                    {/* Fixed Header */}
                    <div className="flex-none bg-white z-10">
                        <DrawerHeader>
                            <DrawerTitle className="flex justify-between items-center">
                                <div className="text-violet-950 font-default">Post Preview</div>
                                <button onClick={() => onOpenChange(false)}>
                                    <IoIosCloseCircle className="w-8 h-8 text-sky"/>
                                </button>
                            </DrawerTitle>
                            <DrawerDescription className="text-left text-violet-950 text-sm font-default">
                            This preview shows how your post image will appear on mobile devices.
                            </DrawerDescription>
                        </DrawerHeader>
                        {imagePreviewUrl && (
                            <div className="bg-white max-x-[270px] max-h-[270px]">
                                <div className="flex justify-center items-center mb-4"> 
                                    <img 
                                        src={imagePreviewUrl} 
                                        ref={imageRef} 
                                        alt="post image preview" 
                                        className="max-x-[270px] max-h-[270px] object-cover"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Fixed Footer */}
                    <div className="flex-none bg-white">
                        <DrawerFooter>
                            <div className="flex w-full items-center fixed bottom-5 left-0 px-2">
                                <input value={message} onChange={(e) => onMessageChange(e.target.value)} className="w-full px-4" placeholder="Add a caption">
                                </input>
                                <div onClick={onSubmit} className="mx-2 rounded-full p-1 flex justify-center items-center">
                                    <IoMdSend className="text-sky w-8 h-8"/>
                                </div>
                            </div>
                        </DrawerFooter>
                    </div>
                </div>
            </DrawerContent>
        </Drawer>
    );
};

export default PostThumbnail