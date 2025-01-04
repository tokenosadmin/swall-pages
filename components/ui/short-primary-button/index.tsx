import { Button } from "components/ui/button";


export default function ShortPrimaryButton({children, onClick }: {children: any, onClick: () => void}) {
    return (
        // <div>
            <Button asChild className="w-36 h-9 px-3.5 py-2.5 bg-sky rounded-lg justify-center items-center inline-flex overflow-hidden 
            text-white text-base font-bold font-default hover:cursor-pointer hover:bg-sky/80" onClick={onClick}>
                {children}
            </Button>
        // </div>
    )
}