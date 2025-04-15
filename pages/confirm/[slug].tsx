import { CheckCircleIcon, CheckIcon } from "@heroicons/react/24/outline";
import * as Separator from "@radix-ui/react-separator"
import { fetchPost, getPreProfileKV } from "client";
import { CONFIRM_CREATE_KV_API_ROUTE, CONFIRM_ROUTE, PROFILE_CREATE_ROUTE, RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import Image from 'next/image'
import * as Checkbox from "@radix-ui/react-checkbox";
import { LoadingDots } from "components/icons";
import LongPrimaryButtonLoading from "~/components/ui/long-primary-button-loading";
import LongPrimaryButton from "~/components/ui/long-primary-button";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };

    let myAddress = slug

    let mainRes = await getPreProfileKV(myAddress)
    let existingMain = null
    if (mainRes) {
        existingMain = mainRes
    }
    
    return { props: { myAddress, existingMain } };
}

export default withZkLoginSessionRequired( ({session, myAddress, existingMain} 
    : {session: any, myAddress: string, existingMain: any}) => {

    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [main, setMain] = useState<any>(null);
    const [checked, setChecked] = useState(true);
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const redirect = router.query.redirectTo
    const asPath = router.asPath

    useEffect(() => {
        const getConfirm = async () => {
            //const storedMain = window.sessionStorage.getItem(MAIN_SUFFIX);
            let redirectURL = ''
            if (redirect && redirect.length > 0 && redirect !== asPath) {
                redirectURL = window.location.origin + `${CONFIRM_ROUTE}/${myAddress}?redirectTo=${redirect}`
            } else {
                redirectURL = window.location.origin + `${CONFIRM_ROUTE}/${myAddress}`
            }
            //console.log('existingMain', existingMain)
            if (existingMain) {
                //let mainJSON = JSON.parse(getMain)
                setMain(existingMain)
            }
            router.replace(redirectURL, undefined, { shallow: true })
        }
        getConfirm()
    }, [user])

    const handleProceed = async () => {
        if (!checked) {
            setError('Please agree to the terms and conditions')
            return
        }
        setIsCreating(true)
        const data = await fetchPost(CONFIRM_CREATE_KV_API_ROUTE, {current_address: myAddress})
        console.log('data in confirm', data)
        if (redirect && redirect.length > 0 && redirect !== asPath) {
            window.location.replace(`${PROFILE_CREATE_ROUTE}/${myAddress}?redirectTo=${redirect}`)
        } else {
            window.location.replace(`${PROFILE_CREATE_ROUTE}/${myAddress}`)
        }
    }

    const onCheckboxChange = () => {
        setChecked(!checked)
        setError(null)
    }
    
    return (
    <div className="w-screen h-screen bg-gradient-to-b bg-yellow flex flex-col items-center justify-center px-10 pt-6">
        <div className="w-full h-auto bg-white rounded-xl">
            <div className="flex flex-col items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-gray-200 mt-4">
                {main ? <Image src={main.picture} width={500} height={500}  className="rounded-full" alt="profile"/> 
                    : 
                    <Image src='https://abs.twimg.com/sticky/default_profile_images/default_profile.png' width={500} height={500}  className="rounded-full" alt="profile"/>
                    }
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
                        <div className="flex items-center justify-center mt-2">
                            <div className="flex items-center">
                                <Checkbox.Root
                                    className="flex w-5 h-5 appearance-none items-center justify-center rounded bg-white border border-violet-950 outline-none hover:bg-violet3"
                                    checked={checked} onCheckedChange={onCheckboxChange}
                                    id="c1"
                                >
                                    <Checkbox.Indicator className="text-violet11">
                                    {checked && (
                                        <CheckIcon className="w-4 h-4 text-violet-950"/>
                                    )}
                                    </Checkbox.Indicator>

                                </Checkbox.Root>
                                <label
                                    className="pl-[15px] text-sm leading-none text-violet-950"
                                    htmlFor="c1"
                                >
                                    I agree to the <a className="underline" href="https://www.swall.xyz/terms-of-use" target="_blank" rel="noopener noreferrer">Terms of Use</a> and <a className="underline" href="https://www.swall.xyz/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.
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
            {error && <div className="text-center text-red-500 text-sm font-normal font-default mt-2 px-2">{error}</div>}
            <div className="w-full my-4 flex justify-center">
                {isCreating ? (
                    <LongPrimaryButtonLoading />
                ) : (
                    <LongPrimaryButton onClick={handleProceed}>
                        <div className="text-white text-center">Proceed</div>
                    </LongPrimaryButton>
                )}
            </div>
        </div>
    </div>
    )
})