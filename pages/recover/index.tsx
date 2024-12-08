import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import { RECOVERY_CREATE_KV_ROUTE, RECOVERY_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { useEffect } from "react";

// export const getServerSideProps: GetServerSideProps = async (context: any) => {
//     console.log('in recover index ' + JSON.stringify(context.query))
//     let redirectTo = ''
//     if ( context.query.redirectTo ) {
//       redirectTo = context.query.redirectTo as string
//       console.log('in redirect redirectTo ' + redirectTo)
//     }
//     let email1 = ''
//     if ( context.query.email1 ) {
//         email1 = context.query.email1 as string
//         console.log('in email1 ' + email1)
//     }
//     return { props: { redirectTo : redirectTo, email1 : email1 } };
//}


export default withZkLoginSessionRequired( ({session } : {session: any }) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const redirect = router.query.redirectTo;
    const asPath = router.asPath;
    
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        const checkMultisig = async () => {
            const multisig = await getMultisigKV(user.wallet);
            console.log('multisig', JSON.stringify(multisig))
            if(multisig) {
                alert('Multisig already exists')
                if (redirect && redirect.length > 0 && redirect !== asPath) { 
                    router.push(`${RECOVERY_CREATE_ROUTE}/${multisig.multisig}?redirectTo=${redirect}`);
                } else {
                    router.push(`${RECOVERY_CREATE_ROUTE}/${multisig.multisig}`);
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
            <Loading text="Loading address..."/>
        </div>
    )
})