import { Button } from "components/ui/button";


export default function LongPrimaryButtonDisable({children}: {children: React.ReactNode}) {

    return (
       <Button disabled className="w-80 h-9 px-3.5 py-1 bg-sky/80 rounded-lg justify-center items-center
        font-bold font-default text-base">
            {children}
        </Button>

    )
}