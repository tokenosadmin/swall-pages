import { Button } from "components/ui/button";


export default function ShortSecondaryButton({children, onClick }: {children: any, onClick: () => void}) {
    return (
        // <div>
            <Button asChild variant="secondary" className="w-36 h-9 px-3.5 py-2.5 bg-white rounded-lg border border-violet-950 justify-center 
            items-center inline-flex overflow-hidden hover:cursor-pointer text-violet-950 text-base font-bold font-default" onClick={onClick}>
                {children}
            </Button>
        // </div>
    )
}