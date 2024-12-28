import { MinusCircleIcon } from "@heroicons/react/24/outline";
import AddHomeScreen from "components/add-home-screen";
import { AUTH_IDENTIFIER, CHANNEL_OVERVIEW_ROUTE, MAIN_CHANGE_IDENTIFIER, NEW_EMAIL1_IDENTIFIER, NEW_EMAIL2_IDENTIFIER } from "const";
import useUserAgent from "hooks/useUserAgent";
import { sui } from "lib/hooks/sui";
import {
  APPLE_CLIENT_ID,
  FACEBOOK_CLIENT_ID,
  GOOGLE_CLIENT_ID,
  TWITCH_CLIENT_ID,
} from "lib/shared/openid";
import { first } from "lib/shared/utils";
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
                        <div className="w-full h-auto bg-white rounded-xl flex-col justify-start items-start gap-6 inline-flex py-5">
                            {/* <div className="text-zinc-500 text-center text-sm font-bold font-default px-5">Choose an option to create an account or login.</div> */}
                            <div className="flex flex-col gap-y-4 w-full px-5">
                            {GOOGLE_CLIENT_ID && (
                                <div className="bg-blue-600 rounded-lg justify-center items-center text-center text-white py-2 font-default shadow-md">
                                    <button className="font-default font-bold text-base text-white"
                                    onClick={() => {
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
                                    }}
                                    >
                                    Continue with Google
                                    </button>
                                </div>
                            )}
                            {FACEBOOK_CLIENT_ID && (
                                <div className="bg-white rounded-lg justify-start items-center text-center text-slate-800 py-2 shadow-md">
                                    <button disabled={true} className="font-default font-bold text-base text-slate-800" 
                                    onClick={() => {
                                        void router.replace(
                                        getFacebookAuthUrl(
                                            session,
                                            FACEBOOK_CLIENT_ID!,
                                            "facebook", // Update if moved to another path
                                            redirectTo,
                                            ['email'],
                                        ),
                                        );
                                    }}
                                    >
                                    Continue with Facebook (Coming Soon)
                                    </button>
                                </div>
                            )}
                            {APPLE_CLIENT_ID && (
                            <div className="bg-black rounded-lg justify-start items-center text-center text-white py-2 shadow-md">
                                <button className="font-default font-bold text-base text-white"
                                onClick={() => {
                                    void router.replace(
                                    getAppleAuthUrl(
                                        session,
                                        APPLE_CLIENT_ID!,
                                        "apple", // Update if moved to another path
                                        redirectTo,
                                        ['email', 'name'],
                                    ),
                                    );
                                }}
                                >
                                    Continue with Apple
                                </button>
                            </div>
                            )}
                            {TWITCH_CLIENT_ID && (
                                <div className="bg-purple-600 rounded-lg justify-start items-center text-center text-white py-2 shadow-md">
                                    <button className="font-default font-bold text-base text-white"
                                onClick={() => {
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
                                    }}
                                >
                                Continue with Twitch
                                </button>   
                                </div>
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
                    <div className="text-[#351c75] text-3xl font-bold font-['Roboto']">Login</div>
                    <div className="self-stretch justify-center items-center gap-1.5 inline-flex">
                        <div className="text-[#828282] text-[13px] font-normal font-default">Choose an option to create an account or login.</div>
                    </div>
                </div>
                <div className="flex flex-col gap-y-4 w-full">
                    {GOOGLE_CLIENT_ID && (
                        <div className="bg-blue-600 rounded-lg justify-center items-center text-center text-white py-2 font-default shadow-md">
                            <button className="font-default font-bold text-base text-white"
                            onClick={() => {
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
                            }}
                            >
                            Continue with Google
                            </button>
                        </div>
                    )}
                    {FACEBOOK_CLIENT_ID && (
                        <div className="bg-white rounded-lg justify-start items-center text-center text-slate-800 py-2 shadow-md">
                            <button disabled={true} className="font-default font-bold text-base text-slate-800" 
                            onClick={() => {
                                void router.replace(
                                getFacebookAuthUrl(
                                    session,
                                    FACEBOOK_CLIENT_ID!,
                                    "facebook", // Update if moved to another path
                                    redirectTo,
                                    ['email'],
                                ),
                                );
                            }}
                            >
                            Continue with Facebook (Coming Soon)
                            </button>
                        </div>
                    )}
                    {APPLE_CLIENT_ID && (
                    <div className="bg-black rounded-lg justify-start items-center text-center text-white py-2 shadow-md">
                        <button className="font-default font-bold text-base text-white"
                        onClick={() => {
                            void router.replace(
                            getAppleAuthUrl(
                                session,
                                APPLE_CLIENT_ID!,
                                "apple", // Update if moved to another path
                                redirectTo,
                                ['email', 'name'],
                            ),
                            );
                        }}
                        >
                            Continue with Apple
                        </button>
                    </div>
                    )}
                    {TWITCH_CLIENT_ID && (
                        <div className="bg-purple-600 rounded-lg justify-start items-center text-center text-white py-2 shadow-md">
                            <button className="font-default font-bold text-base text-white"
                        onClick={() => {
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
                            }}
                        >
                        Continue with Twitch
                        </button>   
                        </div>
                    )}
                </div>
            </div>)}

        </div>
    );
  },
);
