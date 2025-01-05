import { Button } from "components/ui/button";
import { LoadingDots } from "~/components/icons";


export default function LongPrimaryButtonLoading() {

    return (
       <Button disabled className="w-80 h-9 px-3.5 py-1 bg-sky rounded-lg justify-center items-center
        hover:cursor-pointer hover:bg-sky/80 font-bold font-default text-base">
            <div className="text-white text-center"><LoadingDots /></div>
        </Button>
    )
}