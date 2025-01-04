import { Button } from "components/ui/button";


export default function LongPrimaryButton({children, disabled, onClick }: {children: React.ReactNode, disabled: boolean, onClick: () => void}) {

    console.log(disabled)
    return (
    <>
       { disabled && <Button disabled className="w-80 h-9 px-3.5 py-1 bg-sky rounded-lg justify-center items-center
        hover:cursor-pointer hover:bg-sky/80 font-bold font-default text-base" onClick={onClick}>
            {children}
        </Button>}
        {!disabled && <Button asChild className="w-80 h-9 px-3.5 py-1 bg-sky rounded-lg justify-center items-center
        hover:cursor-pointer hover:bg-sky/80 font-bold font-default text-base" onClick={onClick}>
            {children}
        </Button>}
    </>
    )
}