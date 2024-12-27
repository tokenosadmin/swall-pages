import { checkMultisigExists } from "client";
import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import { CHANNEL_CONFIRM_ROUTE, CONFIRM_ROUTE, NOSTR_CREATE_ROUTE, PASSKEY_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";


export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const redirect = router.query.redirectTo as string;
    const asPath = router.asPath;
    
    useEffect(() => {

        const checkMultisig = async () => {
            if (user && user.wallet) {

                await checkMultisigExists(user.wallet, '/market', asPath)
            }
        }
        checkMultisig();
    }, [user]);

    return (
        <div>
            <Loading text="Loading..." />
        </div>
    )
})
