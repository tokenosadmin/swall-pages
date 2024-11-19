import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
 

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    let licenseTotal = 0
    let memberTotal = 0
    let todayLicenseIncrease = 0
    let todayLicenseDecrease = 0
    let todayMemberIncrease = 0
    let todayMemberDecrease = 0
    let channel = request.body.channel
    
    let licenseSUIPrice = request.body.licenseSUIPrice
    let licenseUSDPrice = request.body.licenseUSDPrice
    
    let todayValue: any = await kvclient.get(`${todayStr}:${channel}:license:total`);
    let yesterdayValue: any = await kvclient.get(`${yesterdayStr}:${channel}:license:total`);
    //console.log('in overviewKV today ' + JSON.stringify(todayValue))
    //console.log('in overviewKV yesterday ' + JSON.stringify(yesterdayValue))
    if (todayValue) {
            licenseTotal = todayValue.licenseTotal + 1
            memberTotal = todayValue.memberTotal
            todayLicenseIncrease = todayValue.todayLicenseIncrease + 1
            todayLicenseDecrease = todayValue.todayLicenseDecrease
            todayMemberIncrease = todayValue.todayMemberIncrease
            todayMemberDecrease = todayValue.todayMemberDecrease
    } else {
        if (yesterdayValue) {
            licenseTotal = yesterdayValue.licenseTotal + 1
            memberTotal = yesterdayValue.memberTotal
            todayLicenseIncrease = yesterdayValue.todayLicenseIncrease + 1
            todayLicenseDecrease = yesterdayValue.todayLicenseDecrease
            todayMemberIncrease = yesterdayValue.todayMemberIncrease
            todayMemberDecrease = yesterdayValue.todayMemberDecrease
        } else {
            licenseTotal = 1
            memberTotal = 0
            todayLicenseIncrease = 1
            todayLicenseDecrease = 0
            todayMemberIncrease = 0
            todayMemberDecrease = 0
        }
    }

    await kvclient.set(`${todayStr}:${channel}:license:total`, {licenseTotal,  memberTotal, licenseSUIPrice, licenseUSDPrice, todayLicenseIncrease, todayLicenseDecrease, todayMemberIncrease, todayMemberDecrease});
 
    return response.status(200).json({licenseTotal,  memberTotal, licenseSUIPrice, licenseUSDPrice, todayLicenseIncrease, todayLicenseDecrease, todayMemberIncrease, todayMemberDecrease});
}
