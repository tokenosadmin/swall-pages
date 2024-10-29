import { getMultisigKV } from "client/multisig";
import { CONFIRM_ROUTE, NOSTR_CREATE_ROUTE, PASSKEY_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";


export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const redirectTo = router.query.redirectTo as string;
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        // if(user) {
        //     router.push(`/recover/add/${user.wallet}`);
        // }
        const checkMultisig = async () => {
            const multisig = await getMultisigKV(user.wallet);
            console.log('multisig', JSON.stringify(multisig.multisig))
            if(multisig.multisig) {
                router.push(`${CONFIRM_ROUTE}/${multisig.multisig}?redirectTo=${redirectTo}&newNostr=true`);
            } else {
                router.push(`/recover/add/${user.wallet}`);
            }
        }
        checkMultisig();
    }, [user]);

    return (
        <div>
            <h1>Nostr</h1>
        </div>
    )
})
