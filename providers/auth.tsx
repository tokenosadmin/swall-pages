
import { LOGIN_ROUTE,} from "const";
import { useZkLoginSession, withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";


const AuthProvider = (props: { children: React.ReactNode }) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = useZkLoginSession();
    const router = useRouter();
    const asPath = router.asPath

    useEffect(() => {
        //console.log('in auth provider', JSON.stringify(asPath))
        if (user && !user.wallet && !asPath.includes(LOGIN_ROUTE) 
            && !asPath.includes('banner') && asPath !== '/' 
            && !asPath.includes('redirect') && !asPath.includes('campaign/post')) {
           window.location.replace(`${LOGIN_ROUTE}?redirectTo=${asPath}`)
        }
    }, [user])

    
    return (
        <>
            {props.children}
        </>
    )
}

export default AuthProvider;