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
import { ScrollArea } from "~/components/ui/scroll-area"
import { ravenAtom } from "atoms";
import { useAtom } from "jotai";
import { POST_MUTATE_API_ROUTE } from "~/const";

const PostOriginal = ({
    isOpen,
    onOpenChange,
    originalImageUrl,
}: {
    isOpen: boolean,
    onOpenChange: (open: boolean) => void,
    originalImageUrl: string,
}) => {
    const imageRef = useRef<HTMLImageElement>(null);
    const drawerContentRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState({ x: 50, y: 0 });
    const [inputMode, setInputMode] = useState<boolean>(false)
    const [message, setMessage] = useState<string>('')
    const [attach, setAttach] = useState<string>('')
    const [raven] = useAtom(ravenAtom)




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
                            <DrawerTitle className="flex justify-end items-center">
                                {/* <div className="text-violet-950 font-default">Post Preview</div> */}
                                <button onClick={() => onOpenChange(false)}>
                                    <IoIosCloseCircle className="w-8 h-8 text-sky"/>
                                </button>
                            </DrawerTitle>
                            <DrawerDescription className="text-left text-violet-950 text-sm font-default">
                            {/* This preview shows how your post image will appear on mobile devices. */}
                            </DrawerDescription>
                        </DrawerHeader>
                        <div className="flex justify-center items-center">  
                            <ScrollArea className="h-[calc(100vh-100px)]">
                                <img src={originalImageUrl} className="w-full h-full py-2"/>
                            </ScrollArea>
                        </div>
                    </div>

                    {/* Fixed Footer */}
                    {/* <div className="flex-none bg-white">
                        <DrawerFooter>
                            <div className="flex w-full items-center fixed bottom-5 left-0 px-2">
                                <input value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-4" placeholder="Add a caption">
                                </input>
                                <div onClick={() => {onSubmit(message)}} className="mx-2 rounded-full p-1 flex justify-center items-center">
                                    <IoMdSend className="text-sky w-8 h-8"/>
                                </div>
                            </div>
                        </DrawerFooter>
                    </div> */}
                </div>
            </DrawerContent>
        </Drawer>
    );
};

export default PostOriginal