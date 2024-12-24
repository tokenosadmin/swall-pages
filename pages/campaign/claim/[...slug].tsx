import { get } from "@github/webauthn-json";
import { fetchPost, getProfileKV } from "client";
import { CAMPAIGN_SECRET_OBJECT_ID } from "lib/api/move";
import { getCampaignKV } from "client";
import { RPID } from "lib/api/move";
import { useCampaignClaimMutation } from "lib/hooks/api";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next";
import { useState } from "react";
import { Drawer } from "vaul";
import { CAMPAIGN_CLAIM_MUTATEDB_API_ROUTE, CAMPAIGN_CLAIM_MUTATEKV_API_ROUTE } from "const";


export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    let campaign_post_id = slug[0]
    let campaign_post_owner = slug[1]
    let campaign_post_referral = slug[2]
    let myAddress = slug[3]
    let campaign = await getCampaignKV(campaign_post_owner, campaign_post_id)
    // console.log('campaign', campaign)
    if (!campaign) {
        return { 
            redirect: {
                destination: '/campaignNotFound',
                permanent: false,
            },
        }
    }
    let profile = await getProfileKV(myAddress)
    return { props: { campaign: campaign, profile: profile, owner: campaign_post_owner, 
        referral: campaign_post_referral, myAddress: myAddress } };
}

export default withZkLoginSessionRequired( ({session, campaign, owner, referral, myAddress} 
    : {session: any, isOpen: boolean, onClose: () => void, onConfirm: (text: string) => void, campaign: any, owner: any, referral: any, myAddress: any}) => {
    
        const {user, localSession} = session
        const [isOpen, setIsOpen] = useState(true)
        const [errorMessage, setErrorMessage] = useState<any>(null);
        const [challenge, setChallenge] = useState("");
        const [claimLoading, setClaimLoading] = useState(false)
        const { mutateAsync: claimCampaign, isPending: isClaiming } = useCampaignClaimMutation(setErrorMessage)

        const handleClaim = async () => {

            console.log('claim')
            const credential = await get({
                publicKey: {
                  challenge,
                  timeout: 6000,
                  userVerification: "required",
                  rpId: RPID,
                },
            });
            const verifyRes = await fetch("/api/passkey/verify", {
                method: "POST",
                body: JSON.stringify({ credential }),
                headers: {
                  "Content-Type": "application/json",
                },
            });
            if (verifyRes.ok) {
                let claimResult = await claimCampaign({
                    multisigAddress: myAddress,
                    secret_code: 'test',
                    referral_address: referral,
                    campaign_id: campaign.campaign_id,
                    campaign_secret: CAMPAIGN_SECRET_OBJECT_ID,
                    keyPair: localSession.ephemeralKeyPair,
                })
                console.log('claimResult', claimResult)
                let claimBody = {
                    digest: claimResult.txDigest,
                    campaign_id: campaign.campaign_id,
                    campaign_post_id: campaign.campaign_post_id,
                    campaign_event_id: campaign.event_id,
                    total_amount: claimResult.claim.total_amount,
                    referee_address: claimResult.claim.referee_address,
                    referee_amount: claimResult.claim.referee_amount,
                    referral_address: claimResult.claim.referral_address,
                    referral_amount: claimResult.claim.referral_amount,
                    campaign_owner_address: claimResult.claim.campaign_owner_address,
                    campaign_owner_amount: claimResult.claim.campaign_owner_amount,
                    campaign_package_id: campaign.campaign_package_id,
                    campaign_oracle_object_id: campaign.campaign_oracle_object_id,
                    campaign_fee_object_id: campaign.campaign_fee_object_id,
                    campaign_secret_object_id: campaign.campaign_secret_object_id,
                    price_mist: campaign.price_mist,
                    status: 'ACTIVE',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                } 
                let claimRes = await fetchPost(`${CAMPAIGN_CLAIM_MUTATEDB_API_ROUTE}`, claimBody)
                let claimKVBody = {
                    myAddress: myAddress,
                    campaign_event_id: campaign.event_id,
                    referral_address: claimResult.claim.referral_address,
                    claim: claimRes
                }
                let claimKVRes = await fetchPost(`${CAMPAIGN_CLAIM_MUTATEKV_API_ROUTE}`, claimKVBody)
                console.log('claimKVRes', claimKVRes)
            } else {
                setClaimLoading(false)
                setErrorMessage('Failed to claim')
            }
        }

        const handleCancel = () => {
            //setIsOpen(false)
            window.location.replace(`/campaign/post/${campaign.event_id}/${owner}/${referral}/${myAddress}`)
        }
    
    return (
        <Drawer.Root dismissible={false} open={isOpen} onOpenChange={setIsOpen}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Title className="text-white">Claim</Drawer.Title>
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[50%] fixed bottom-0 left-0 right-0 px-5">
                
                <div className="flex justify-around mt-4">
                    <button className="bg-sky py-3 rounded-xl" onClick={handleClaim}>
                        <span className="font-bold text-white px-10">Claim</span>
                    </button>
                    
                    <button onClick={handleCancel} className="bg-white py-3 rounded-xl">
                        <span className="font-bold text-purpple px-10">Cancel</span>
                    </button>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
})