import { getMultisigKV } from "client/multisig";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";

export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        const checkMultisig = async () => {
            const multisig = await getMultisigKV(user.wallet);
            //console.log('in wallet index ', JSON.stringify(multisig.multisig))
            if(!multisig.multisig) {
                router.push(`/recover/add/${user.wallet}`);
            } else {
                router.push(`/wallet/${multisig.multisig}`);
            }
        }
        checkMultisig();
    }, [user]);
    
    return (
        <div>
            <h1>Loading Multisig Address</h1>
        </div>
    )
})