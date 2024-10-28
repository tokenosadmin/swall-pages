import { getMultisigKV } from "client/multisig";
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
    const redirectTo = router.query.redirectTo;
    const email1 = router.query.email1;
    const email2 = router.query.email2;
    
    useEffect(() => {
        // TODO: check if multisig exists based on user.wallet
        const checkMultisig = async () => {
            const multisig = await getMultisigKV(user.wallet);
            console.log('multisig', JSON.stringify(multisig.multisig))
            if(multisig.multisig) {
                //alert('Multisig already exists')
                router.push(redirectTo as string)
            } else {
                if (email1) {
                    router.push(`/recover/add/${user.wallet}?redirectTo=${redirectTo}&email1=true`);
                } else if (email2) {
                    router.push(`/recover/add/${user.wallet}?redirectTo=${redirectTo}&email2=true`);
                } else {
                    router.push(`/recover/add/${user.wallet}?redirectTo=${redirectTo}&main=true`);
                }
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