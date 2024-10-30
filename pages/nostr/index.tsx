import { getMultisigKV } from "client/multisig";
import { NOSTR_CREATE_ROUTE, PASSKEY_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";


export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const redirect = router.query.redirectTo as string;
    const asPath = router.asPath;
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        // if(user) {
        //     router.push(`/recover/add/${user.wallet}`);
        // }
        const checkMultisig = async () => {
            const multisig = await getMultisigKV(user.wallet);
            console.log('multisig', JSON.stringify(multisig))
            if(multisig) {
                if (redirect && redirect.length > 0 && redirect !== asPath) { 
                    router.push(`${NOSTR_CREATE_ROUTE}/${multisig.multisig}?redirectTo=${redirect}&newNostr=true`);
                } else {
                    router.push(`${NOSTR_CREATE_ROUTE}/${multisig.multisig}?newNostr=true`);
                }
            } else {
                if (redirect && redirect.length > 0 && redirect !== asPath) { 
                    router.push(`/redirect?redirectTo=${redirect}&main=true`);
                } else {
                    router.push(`/redirect?main=true`);
                }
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
