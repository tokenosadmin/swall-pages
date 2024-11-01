import { getMultisigKV } from "client/multisig";
import { getNostrKV } from "client/nostr";
import { getPasskeyKV } from "client/passkey";
import { AUTH_IDENTIFIER, CHANNEL_CREATE_ROUTE, MAIN_CHANGE_IDENTIFIER, NEW_EMAIL1_IDENTIFIER, NEW_EMAIL2_IDENTIFIER, NEW_NOSTR_IDENTIFIER, NEW_PASSKEY_IDENTIFIER, NOSTR_CREATE_API_ROUTE, PASSKEY_CREATE_ROUTE, PROFILE_CREATE_ROUTE, RECOVERY_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { useEffect } from "react";


export default withZkLoginSessionRequired( ({ session } : { session: any }) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter();
    const asPath = router.asPath
    const redirect = router.query.redirectTo;
    const newEmail1 = router.query[NEW_EMAIL1_IDENTIFIER];
    const newEmail2 = router.query[NEW_EMAIL2_IDENTIFIER];
    const mainChange = router.query[MAIN_CHANGE_IDENTIFIER];
    const auth = router.query[AUTH_IDENTIFIER];
    useEffect(() => {

        const checkOnboarding2 = async () => {
            if (newEmail1) {
                if (redirect && redirect.length > 0 && redirect !== asPath) { 
                    if (router.isReady) {
                        router.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${NEW_EMAIL1_IDENTIFIER}=true`);
                    }
                } else {
                    if (router.isReady) {
                        router.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${NEW_EMAIL1_IDENTIFIER}=true`);
                    }
                }
            } else if (newEmail2) {
                if (redirect && redirect.length > 0 && redirect !== asPath) { 
                    if (router.isReady) {
                        router.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${NEW_EMAIL2_IDENTIFIER}=true`);
                    }
                } else {
                    if (router.isReady) {
                        router.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${NEW_EMAIL2_IDENTIFIER}=true`);
                    }
                }
            } else if (mainChange) {
                if (redirect && redirect.length > 0 && redirect !== asPath) { 
                    if (router.isReady) {
                        router.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${MAIN_CHANGE_IDENTIFIER}=true`);
                    }
                } else {
                    if (router.isReady) {
                        router.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${MAIN_CHANGE_IDENTIFIER}=true`);
                    }
                }
            } else if (auth) {
                const multisig = await getMultisigKV(user.wallet);
                console.log('in redirect checkOnboarding', JSON.stringify(multisig))
                if(multisig) {
                    alert('Multisig alreadyexists')
                    const passkey = await getPasskeyKV(multisig);
                    if (passkey) {
                        alert('passkey alreadyexists')
                        const nostr = await getNostrKV(multisig);
                        if (nostr) {
                            alert('nostr alreadyexists')
                                // login
                            if (redirect && redirect.length > 0 && redirect !== asPath) { 
                                if (router.isReady) {
                                    router.replace(redirect as string);
                                }
                            } else {
                                if (router.isReady) {
                                    router.replace(`${PROFILE_CREATE_ROUTE}/${user.wallet}`);
                                }
                            }
                            
                        } else {
                            if (redirect && redirect.length > 0 && redirect !== asPath) { 
                                if (router.isReady) {
                                    router.replace(`${NOSTR_CREATE_API_ROUTE}/${user.wallet}?redirectTo=${redirect}&${NEW_NOSTR_IDENTIFIER}=true`);
                                }
                            } else {
                                if (router.isReady) {
                                    router.replace(`${NOSTR_CREATE_API_ROUTE}/${user.wallet}?${NEW_NOSTR_IDENTIFIER}=true`);
                                }
                            }
                        }
                    } else {
                        if (redirect && redirect.length > 0 && redirect !== asPath) { 
                            if (router.isReady) {
                                router.replace(`${PASSKEY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${NEW_PASSKEY_IDENTIFIER}=true`);
                            }
                        } else {
                            if (router.isReady) {
                                router.replace(`${PASSKEY_CREATE_ROUTE}/${user.wallet}?${NEW_PASSKEY_IDENTIFIER}=true`);
                            }
                        }
                    }
                } else {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        if (router.isReady) {   
                            router.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${AUTH_IDENTIFIER}=true`);
                        }
                    } else {
                        if (router.isReady) {
                            router.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${AUTH_IDENTIFIER}=true`);
                        }
                    }
                }
            } else {
                console.error('no query params')
            }
        }
        
        // TODO: check if multisig exists based on user.wallet
        const checkOnboarding = async () => {
            const multisig = await getMultisigKV(user.wallet);
            console.log('in redirect checkOnboarding', JSON.stringify(multisig))
            if(multisig) {
               // alert('Multisig alreadyexists')
                const passkey = await getPasskeyKV(multisig);
                if (passkey) {
                   // alert('passkey alreadyexists')
                    const nostr = await getNostrKV(multisig);
                    if (nostr) {
                       // alert('nostr alreadyexists')
                        if (newEmail1) {
                            if (redirect && redirect.length > 0 && redirect !== asPath) { 
                                if (router.isReady) {
                                    window.location.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${NEW_EMAIL1_IDENTIFIER}=true`);
                                }
                            } else {
                                if (router.isReady) {
                                    window.location.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${NEW_EMAIL1_IDENTIFIER}=true`);
                                }
                            }
                        } else if (newEmail2) {
                            if (redirect && redirect.length > 0 && redirect !== asPath) { 
                                if (router.isReady) {
                                    window.location.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${NEW_EMAIL2_IDENTIFIER}=true`);
                                }
                            } else {
                                if (router.isReady) {
                                    window.location.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${NEW_EMAIL2_IDENTIFIER}=true`);
                                }
                            }
                        } else if (mainChange) {
                            if (redirect && redirect.length > 0 && redirect !== asPath) { 
                                if (router.isReady) {
                                    window.location.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${MAIN_CHANGE_IDENTIFIER}=true`);
                                }
                            } else {
                                if (router.isReady) {
                                    window.location.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${MAIN_CHANGE_IDENTIFIER}=true`);
                                }
                            }
                        } else if (auth) {
                            // login
                            if (redirect && redirect.length > 0 && redirect !== asPath) { 
                                if (router.isReady) {
                                    window.location.replace(redirect as string);
                                }
                            } else {
                                if (router.isReady) {
                                    window.location.replace(`${PROFILE_CREATE_ROUTE}/${user.wallet}`);
                                }
                            }
                        } else {
                            console.error('no query params')
                        }
                        
                    } else {
                        if (redirect && redirect.length > 0 && redirect !== asPath) { 
                            if (router.isReady) {
                                window.location.replace(`${NOSTR_CREATE_API_ROUTE}/${user.wallet}?redirectTo=${redirect}&${NEW_NOSTR_IDENTIFIER}=true`);
                            }
                        } else {
                            if (router.isReady) {
                                window.location.replace(`${NOSTR_CREATE_API_ROUTE}/${user.wallet}?${NEW_NOSTR_IDENTIFIER}=true`);
                            }
                        }
                    }
                } else {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        if (router.isReady) {
                            window.location.replace(`${PASSKEY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${NEW_PASSKEY_IDENTIFIER}=true`);
                        }
                    } else {
                        if (router.isReady) {
                            window.location.replace(`${PASSKEY_CREATE_ROUTE}/${user.wallet}?${NEW_PASSKEY_IDENTIFIER}=true`);
                        }
                    }
                }
            } else {
               // alert('no multisig')
                if (newEmail1) {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        if (router.isReady) {
                            window.location.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${NEW_EMAIL1_IDENTIFIER}=true`);
                        }
                    } else {
                        if (router.isReady) {
                            window.location.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${NEW_EMAIL1_IDENTIFIER}=true`);
                        }
                    }
                } else if (newEmail2) {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        if (router.isReady) {
                            window.location.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${NEW_EMAIL2_IDENTIFIER}=true`);
                        }
                    } else {
                        if (router.isReady) {
                            window.location.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${NEW_EMAIL2_IDENTIFIER}=true`);
                        }
                    }
                } else if (mainChange) {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        if (router.isReady) {
                            window.location.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${MAIN_CHANGE_IDENTIFIER}=true`);
                        }
                    } else {
                        if (router.isReady) {
                            window.location.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${MAIN_CHANGE_IDENTIFIER}=true`);
                        }
                    }
                } else if (auth) {
                    if (redirect && redirect.length > 0 && redirect !== asPath) { 
                        if (router.isReady) {
                            window.location.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?redirectTo=${redirect}&${AUTH_IDENTIFIER}=true`);
                        }
                    } else {
                        if (router.isReady) {
                            window.location.replace(`${RECOVERY_CREATE_ROUTE}/${user.wallet}?${AUTH_IDENTIFIER}=true`);
                        }
                    }
                } else {
                    console.error('no query params')
                }
            }
        }
        checkOnboarding();
    }, []);
    
    return (
        <div>
            <h1>Redirecting...</h1>
        </div>
    )
})