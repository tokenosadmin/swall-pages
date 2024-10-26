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

// This page should be installed at path "/auth/login".
// If you move it to a different path, remember to update env NEXT_PUBLIC_LOGIN_PAGE_PATH.
export default withNewZkLoginSession(
  () => relativeToCurrentEpoch(sui),
  ({ session }) => {
    const router = useRouter();
    const redirect = first(router.query.redirectTo);
    console.log('redirect', redirect)
    const redirectTo = window.location.origin +'/recover'

    // TODO useEffect to check if identifier facebook and twitch are already in the session storage

    // Render sign-in options based on what's configured.
    return (
        <div className="w-screen h-screen bg-gradient-to-b from-[#e5e900] to-[#828282] flex flex-col items-center justify-center">
            <img src="/images/swall.png" width={119} height={76}/>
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
                            <button className="font-default font-bold text-base text-slate-800" 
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
                            Continue with Facebook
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

        </div>
    );
  },
);
