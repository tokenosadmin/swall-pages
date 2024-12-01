import { getMultisigKV } from "client/multisig";
import { CONFIRM_ROUTE, CONTACT_MY_ROUTE, NOSTR_CREATE_ROUTE, PASSKEY_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect } from "react";


export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const redirect = router.query.redirectTo as string;
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        const checkMultisig = async () => {
            if(user.wallet) {
                const multisig = await getMultisigKV(user.wallet);
                if(multisig) {
                    window.location.replace(`${CONTACT_MY_ROUTE}/${multisig}`);
                } else {
                    window.location.replace(`/recover/add/${user.wallet}`);
                }
            }
        }
        checkMultisig();
    }, [user]);

    return (
        <div>
            <h1>Loading My Contacts...</h1>
        </div>
    )
})
