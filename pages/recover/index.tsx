import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";


export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        if(user) {
            router.push(`/recover/add/${user.wallet}`);
        }
    }, [user]);
    
    return (
        <div>
            <h1>Recover</h1>
        </div>
    )
})