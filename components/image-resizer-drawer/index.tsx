import { Drawer } from "vaul";
import LongPrimaryButton from "../ui/long-primary-button";


const ImageResizeDrawer = ({resizeOpen, onOpenChange}: 
    {resizeOpen: boolean , onOpenChange: () => void}) => {

    return (
        <Drawer.Root open={resizeOpen} onOpenChange={onOpenChange}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[50%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default p-5">Optimize Your Image</Drawer.Title>
                {/* <div className="text-white text-base font-semibold font-default px-5 mt-2">Optimize Your Image</div> */}
                <div className="text-white text-sm font-normal font-default px-5 mt-2">
                    Enhance your image by resizing, cropping, and adjusting it using <a href="https://imageresizer.com/" target="_blank" rel="noopener noreferrer" className="underline">Resizer.com</a> for the best fit.
                </div>
                <div className="flex justify-center mt-10"> 
                    <LongPrimaryButton onClick={onOpenChange}>
                        <div className="font-bold text-white">Close</div>
                    </LongPrimaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default ImageResizeDrawer   