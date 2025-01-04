import { Button } from "components/ui/button";


export default function LongPrimaryButton({children, onClick }: {children: React.ReactNode, onClick: () => void}) {

    return (
        <Button className="w-80 h-9 bg-sky rounded-lg justify-center items-center
        hover:cursor-pointer hover:bg-sky/80 font-bold font-default text-base" onClick={onClick}>
            {children}
        </Button>
    )
}