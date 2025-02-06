import AddHomeScreen from "components/add-home-screen";
import { AUTH_IDENTIFIER, MAIN_CHANGE_IDENTIFIER, NEW_EMAIL1_IDENTIFIER, NEW_EMAIL2_IDENTIFIER } from "const";
import useUserAgent from "hooks/useUserAgent";
import { sui } from "lib/hooks/sui";
import {
  APPLE_CLIENT_ID,
  FACEBOOK_CLIENT_ID,
  GOOGLE_CLIENT_ID,
  TWITCH_CLIENT_ID,
} from "lib/shared/openid";
import {
  getAppleAuthUrl,
  getFacebookAuthUrl,
  getGoogleAuthUrl,
  getTwitchAuthUrl,
  relativeToCurrentEpoch,
  withNewZkLoginSession,
} from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { motion } from 'framer-motion'
import { Drawer } from "vaul";
import { FcGoogle } from "react-icons/fc";
import { IoLogoApple } from "react-icons/io5";
import { FaFacebook, FaTwitch } from "react-icons/fa";
import LongPrimaryButton from "~/components/ui/long-primary-button";
import { Button } from "~/components/ui/button";

// This page should be installed at path "/auth/login".
// If you move it to a different path, remember to update env NEXT_PUBLIC_LOGIN_PAGE_PATH.
export default withNewZkLoginSession(
  () => relativeToCurrentEpoch(sui),
  ({ session }) => {
    const router = useRouter();
    const [recoveryOpen, setRecoveryOpen] = useState(true);
    const asPath = router.asPath
    const redirect = router.query.redirectTo
    const mainChange = router.query[MAIN_CHANGE_IDENTIFIER];
    const newEmail1 = router.query[NEW_EMAIL1_IDENTIFIER];
    const newEmail2 = router.query[NEW_EMAIL2_IDENTIFIER];
    const [welcomeMessage, setWelcomeMessage] = useState<string>('Checking device...');
    //const { isMobile = false, userAgentString ,userAgent } = useUserAgent();
    const isMobile = true
    const userAgentString = ''
    const userAgent = ''
    let redirectTo = ''


    useEffect(() => {
        const welcomeMessage = isMobile ? 'You are on a mobile device.' : 'You are on a desktop device. Please use a mobile device to view this app.';
        setWelcomeMessage(welcomeMessage);
    }, [isMobile]);

    if (newEmail1) {
        if (redirect && redirect.length > 0 && redirect !== asPath) { 
            redirectTo = window.location.origin +'/redirect?redirectTo=' + redirect + `&${NEW_EMAIL1_IDENTIFIER}=true`
        } else {
            redirectTo = window.location.origin +`/redirect?${NEW_EMAIL1_IDENTIFIER}=true`
        }
        
    } else if (newEmail2) {
        if (redirect && redirect.length > 0 && redirect !== asPath) { 
            redirectTo = window.location.origin +'/redirect?redirectTo=' + redirect + `&${NEW_EMAIL2_IDENTIFIER}=true`
        } else {
            redirectTo = window.location.origin +`/redirect?${NEW_EMAIL2_IDENTIFIER}=true`
        }
    } else if (mainChange) {
        if (redirect && redirect.length > 0 && redirect !== asPath) { 
            redirectTo = window.location.origin +'/redirect?redirectTo=' + redirect + `&${MAIN_CHANGE_IDENTIFIER}=true`
        } else {
            redirectTo = window.location.origin +`/redirect?${MAIN_CHANGE_IDENTIFIER}=true`
        }
    } else {
        if (redirect && redirect.length > 0 && redirect !== asPath) { 
            redirectTo = window.location.origin +'/redirect?redirectTo=' + redirect + `&${AUTH_IDENTIFIER}=true`
        } else {
            redirectTo = window.location.origin +`/redirect?${AUTH_IDENTIFIER}=true`
        }
    }

    if (newEmail1 || newEmail2 || mainChange) {
        return (
            <Drawer.Root dismissible={false} open={recoveryOpen} defaultOpen={true}>
                <Drawer.Portal>
                    <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                    <Drawer.Title className="text-white">Recovery</Drawer.Title>
                    <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0 px-5">
                        <div className="text-white text-lg font-bold font-default py-5">{newEmail1 ? 'Add 1st Recovery Email' : newEmail2 ? 'Add 2nd Recovery Email' : ' Change Main Email'}</div> 
                        <div className="w-full h-auto bg-white rounded-xl flex-col justify-center gap-6 inline-flex py-5">
                            <div className="flex flex-col gap-y-4 w-full px-5 justify-center items-center">
                            {GOOGLE_CLIENT_ID && (
                                <Button asChild className="w-80 h-9 text-black/50 bg-white shadow-[0px_2px_3px_0px_rgba(0,0,0,0.17)] hover:bg-white/80
                                    hover:cursor-pointer font-bold font-default text-base" onClick={() => {
                                        void router.replace(
                                            getGoogleAuthUrl(
                                                session,
                                                GOOGLE_CLIENT_ID!,
                                                "google", // Update if moved to another path
                                                redirectTo,
                                                ['email', 'profile'],
                                                ['select_account']
                                            ),
                                        );
                                    }}>
                                    <div className="flex flex-row items-center justify-center">
                                        <FcGoogle className="w-6 h-6"/>
                                        <div className="text-base font-bold font-default">
                                            Continue with Google
                                        </div>
                                    </div>
                                </Button>
                                
                            )}
                            {APPLE_CLIENT_ID && (
                            <Button asChild className="w-80 h-9 text-white bg-black shadow-[0px_2px_3px_0px_rgba(0,0,0,0.17)] hover:bg-black/80
                            hover:cursor-pointer font-bold font-default text-base" onClick={() => {
                                    void router.replace(
                                        getAppleAuthUrl(
                                            session,
                                            APPLE_CLIENT_ID!,
                                            "apple", // Update if moved to another path
                                            redirectTo,
                                            ['email', 'name'],
                                        ),
                                    );
                                }}>
                                <div className="flex flex-row items-center justify-center">
                                    <IoLogoApple className="w-6 h-6 mr-1"/>
                                    <div className="text-base font-bold font-default">
                                        Continue with Apple
                                    </div>
                                </div>
                            </Button>
                            )}
                            {TWITCH_CLIENT_ID && (
                                <Button asChild className="w-80 h-9 text-white bg-violet-500 shadow-[0px_2px_3px_0px_rgba(0,0,0,0.17)] hover:bg-violet-500/80
                                hover:cursor-pointer font-bold font-default text-base" onClick={() => {
                                    void router.replace(
                                        getTwitchAuthUrl(
                                            session,
                                            TWITCH_CLIENT_ID!,
                                            "twitch", // Update if moved to another path
                                            redirectTo,
                                            ['user:read:email'],
                                            ['email', 'name', 'picture', 'preferred_username'],
                                            true
                                        ),
                                    );
                                }}>
                                <div className="flex flex-row items-center justify-center">
                                <FaTwitch className="w-6 h-6 mr-1"/>
                                    <div className="text-base font-bold font-default text-white">
                                        Continue with Twitch
                                    </div>
                                </div>
                                </Button>
                            )}
                            {FACEBOOK_CLIENT_ID && (
                                <Button asChild disabled className="w-80 h-9 bg-sky text-white shadow-[0px_2px_3px_0px_rgba(0,0,0,0.17)] hover:bg-sky/80
                                hover:cursor-pointer font-bold font-default text-base"
                                    // onClick={() => {
                                    //     void router.replace(
                                    //         getFacebookAuthUrl(
                                    //             session,
                                    //             FACEBOOK_CLIENT_ID!,
                                    //             "facebook", // Update if moved to another path
                                    //             redirectTo,
                                    //             ['email'],
                                    //         ),
                                    //     );
                                    // }}
                                    >
                                    <div className="flex flex-row items-center justify-center">
                                        <FaFacebook className="w-6 h-6 mr-1"/>
                                            <div className="text-base font-bold font-default text-white">
                                                Continue with Facebook (Coming Soon)
                                            </div>
                                    </div>
                                </Button>
                            )}
                            </div>
                        </div>
                    </Drawer.Content>
                </Drawer.Portal>
            </Drawer.Root> 
        )
    }
    // Render sign-in options based on what's configured.
    return (
        <div className="w-screen h-screen bg-yellow flex flex-col items-center justify-center">
            <img src="/images/swall.png" width={119} height={76}/>
            <motion.p
                className="text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
            >{welcomeMessage}</motion.p>
            {userAgentString && <p className="text-center text-xs text-gray-400">{userAgentString}</p>}
            {userAgent && <p className="text-center text-xs text-gray-400">{userAgent}</p>}
            <AddHomeScreen />
            {isMobile && (
            <div className="w-[358px] h-auto p-6 bg-white rounded-xl flex-col justify-start items-start gap-6 inline-flex">
                <div className="self-stretch h-[62px] flex-col justify-center items-center gap-3 flex">
                    <div className="text-[#351c75] text-3xl font-bold font-default">Login</div>
                    <div className="self-stretch justify-center items-center gap-1.5 inline-flex">
                        <div className="text-[#838383] text-sm font-normal font-default">Choose an option to create an account or login.</div>
                    </div>
                </div>
                <div className="flex flex-col gap-y-4 w-full">
                    {GOOGLE_CLIENT_ID && (
                        <Button asChild className="w-80 h-9 text-black/50 bg-white shadow-[0px_2px_3px_0px_rgba(0,0,0,0.17)] hover:bg-white/80
                            hover:cursor-pointer font-bold font-default text-base" onClick={() => {
                                void router.replace(
                                    getGoogleAuthUrl(
                                        session,
                                        GOOGLE_CLIENT_ID!,
                                        "google", // Update if moved to another path
                                        redirectTo,
                                        ['email', 'profile'],
                                        ['select_account']
                                    ),
                                );
                            }}>
                            <div className="flex flex-row items-center justify-center">
                                <FcGoogle className="w-6 h-6"/>
                                <div className="text-base font-bold font-default">
                                    Continue with Google
                                </div>
                            </div>
                        </Button>
                        
                    )}
                    {APPLE_CLIENT_ID && (
                    <Button asChild className="w-80 h-9 text-white bg-black shadow-[0px_2px_3px_0px_rgba(0,0,0,0.17)] hover:bg-black/80
                    hover:cursor-pointer font-bold font-default text-base" onClick={() => {
                            void router.replace(
                                getAppleAuthUrl(
                                    session,
                                    APPLE_CLIENT_ID!,
                                    "apple", // Update if moved to another path
                                    redirectTo,
                                    ['email', 'name'],
                                ),
                            );
                        }}>
                        <div className="flex flex-row items-center justify-center">
                            <IoLogoApple className="w-6 h-6 mr-1"/>
                            <div className="text-base font-bold font-default">
                                Continue with Apple
                            </div>
                        </div>
                    </Button>
                    )}
                    {TWITCH_CLIENT_ID && (
                        <Button asChild className="w-80 h-9 text-white bg-violet-500 shadow-[0px_2px_3px_0px_rgba(0,0,0,0.17)] hover:bg-violet-500/80
                        hover:cursor-pointer font-bold font-default text-base" onClick={() => {
                            void router.replace(
                                getTwitchAuthUrl(
                                    session,
                                    TWITCH_CLIENT_ID!,
                                    "twitch", // Update if moved to another path
                                    redirectTo,
                                    ['user:read:email'],
                                    ['email', 'name', 'picture', 'preferred_username'],
                                    true
                                ),
                            );
                        }}>
                        <div className="flex flex-row items-center justify-center">
                        <FaTwitch className="w-6 h-6 mr-1"/>
                            <div className="text-base font-bold font-default text-white">
                                Continue with Twitch
                            </div>
                        </div>
                        </Button>
                    )}
                    {FACEBOOK_CLIENT_ID && (
                        <Button asChild disabled className="w-80 h-9 bg-sky text-white shadow-[0px_2px_3px_0px_rgba(0,0,0,0.17)] hover:bg-sky/80
                        hover:cursor-pointer font-bold font-default text-base"
                            // onClick={() => {
                            //     void router.replace(
                            //         getFacebookAuthUrl(
                            //             session,
                            //             FACEBOOK_CLIENT_ID!,
                            //             "facebook", // Update if moved to another path
                            //             redirectTo,
                            //             ['email'],
                            //         ),
                            //     );
                            // }}
                            >
                            <div className="flex flex-row items-center justify-center">
                                <FaFacebook className="w-6 h-6 mr-1"/>
                                    <div className="text-base font-bold font-default text-white">
                                        Continue with Facebook (Coming Soon)
                                    </div>
                            </div>
                        </Button>
                    )}
                </div>
            </div>)}

        </div>
    );
  },
);
