import { CheckCircleIcon, CheckIcon } from "@heroicons/react/24/outline";
import * as Separator from "@radix-ui/react-separator"
import { fetchPost } from "client";
import { RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import * as Checkbox from "@radix-ui/react-checkbox";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    let redirectTo = ''
    if ( context.query.redirectTo ) {
      redirectTo = context.query.redirectTo as string
      console.log('in redirect redirectTo ' + redirectTo)
    }
    let multisigAddress = slug
    //console.log('in passkey create slug ' + JSON.stringify(slug))
    return { props: { multisigAddress, redirectTo } };
}

export default withZkLoginSessionRequired( ({session, multisigAddress, redirectTo} 
    : {session: any, multisigAddress: string, redirectTo: string}) => {

    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [main, setMain] = useState<any>(null);
    const [checked, setChecked] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const addPasskey = async () => {
            //const storedMain = window.sessionStorage.getItem(MAIN_SUFFIX);
            const redirectURL = window.location.origin + '/confirm/' + multisigAddress + '?redirectTo=' + redirectTo
            if (user) {
                //let getPasskey = await fetchPost(PASSKEY_RETRIEVE_KV_API_ROUTE, {multisigAddress: multisigAddress})
                let getMain = await fetchPost(RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE, {current_address: multisigAddress})
                console.log('getResult', getMain)
                if (getMain.data) {
                    //let mainJSON = JSON.parse(getMain)
                    setMain(getMain.data)
                }
                router.push(redirectURL, undefined, { shallow: true })
            }
        }
        addPasskey()
    }, [user])
    
    return (
        <div className="w-screen h-screen bg-gradient-to-b bg-yellow flex flex-col items-center justify-center px-10 pt-6">
            <div className="w-full h-auto bg-white rounded-xl">
                <div className="flex flex-col items-center justify-center">
                    {/* {JSON.parse(main)} */}
                    <div className="w-20 h-20 rounded-full bg-gray-200 mt-4">
                        {main ? <img src={main.picture}  className="rounded-full"/> 
                        : 
                        <img src='https://abs.twimg.com/sticky/default_profile_images/default_profile.png'  className="rounded-full"/>}
                    </div>
                    <div className="text-center text-violet-950 text-xl font-bold font-default mt-2">
                        {main && main.name}
                    </div>
                    <div className="text-center text-violet-950 text-xs font-normal font-default my-2">
                        {main && main.email}
                    </div>
                </div>
                <div className="w-full px-5 mt-4">
                    <Separator.Root decorative className="h-px bg-yellow border-1" /> 
                </div>
                    <div className="w-full">
                    <div className="text-center text-violet-950 text-3xl font-bold font-default mt-4">Congratulations!</div>
                    <div className="text-center text-violet-950 text-sm font-normal font-default mt-2 break-words">Your account is now fully set up and secured. You’re ready to explore all the features and start using your wallet.</div>
                    <div className="flex items-center justify-center">
                        <div className="flex items-center">
                            <Checkbox.Root
                                className="flex size-[25px] appearance-none items-center justify-center rounded bg-white shadow-[0_2px_10px] shadow-blackA4 outline-none hover:bg-violet3 focus:shadow-[0_0_0_2px_black]"
                                defaultChecked checked={true} onChange={() => setChecked(!checked)}
                                id="c1"
                            >
                                <Checkbox.Indicator className="text-violet11">
                                    <CheckIcon className="w-5 h-5 text-violet-950"/>
                                </Checkbox.Indicator>
                            </Checkbox.Root>
                            <label
                                className="pl-[15px] text-sm leading-none text-violet-950"
                                htmlFor="c1"
                            >
                                I agree to the Terms of Use and Privacy Policy.
                            </label>
                        </div>
                    </div>
                    <div className="text-center text-violet-950 text-xs font-normal font-default mt-2 px-2">
                        By checking this box, you confirm that you have read and agree to our terms.
                    </div>
                </div>
                <div className="mt-4">
                <div className="text-center text-violet-950 text-lg font-bold font-default">Setup Progress</div>
                <div className="flex justify-between mt-2 px-2">
                    <div className="text-center text-violet-950 text-lg font-bold font-default flex justify-between items-center">
                        <div>Step 1</div>
                        <div>
                            <CheckCircleIcon className="w-10 h-10 text-violet-950"/>
                        </div>

                    </div>
                    <div className="text-center text-violet-950 text-lg font-bold font-default flex justify-between items-center">
                        <div>Step 2</div>
                        <div>
                            <CheckCircleIcon className="w-10 h-10 text-violet-950"/>
                        </div>
                    </div>
                    <div className="text-center text-violet-950 text-lg font-bold font-default flex justify-betwee items-center">
                        <div>Step 3</div>
                        <div>
                            <CheckCircleIcon className="w-10 h-10 text-violet-950"/>
                        </div>
                    </div>
                </div>
            </div>

                <div className="w-full px-5 my-4">
                    <div className="bg-sky py-2.5 rounded-lg flex justify-center">
                        <span className="text-white text-base text-center font-bold font-default">Proceed</span>
                    </div>
                </div>
    
            </div>
        </div>
    )
})