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
    
    let licenseSUIPrice = request.body.licenseSUIPrice
    let licenseUSDPrice = request.body.licenseUSDPrice
    
    let channel = request.body.channel
    
    let todayValue: any = await kvclient.get(`${todayStr}:${channel}:member:total`);
    let yesterdayValue: any = await kvclient.get(`${yesterdayStr}:${channel}:member:total`);
    //console.log('in overviewKV today ' + JSON.stringify(todayValue))
    //console.log('in overviewKV yesterday ' + JSON.stringify(yesterdayValue))
    if (todayValue) {
            licenseTotal = todayValue.licenseTotal 
            memberTotal = todayValue.memberTotal + 1    
            todayLicenseIncrease = todayValue.todayLicenseIncrease 
            todayLicenseDecrease = todayValue.todayLicenseDecrease
            todayMemberIncrease = todayValue.todayMemberIncrease + 1
            todayMemberDecrease = todayValue.todayMemberDecrease
    } else {
        if (yesterdayValue) {
            licenseTotal = yesterdayValue.licenseTotal 
            memberTotal = yesterdayValue.memberTotal + 1
            todayLicenseIncrease = yesterdayValue.todayLicenseIncrease 
            todayLicenseDecrease = yesterdayValue.todayLicenseDecrease
            todayMemberIncrease = yesterdayValue.todayMemberIncrease + 1
            todayMemberDecrease = yesterdayValue.todayMemberDecrease
        } else {
            licenseTotal = 0
            memberTotal = 1
            todayLicenseIncrease = 0
            todayLicenseDecrease = 0
            todayMemberIncrease = 1
            todayMemberDecrease = 0
        }
    }

    await kvclient.set(`${todayStr}:${channel}:member:total`, {licenseTotal,  memberTotal, licenseSUIPrice, licenseUSDPrice, todayLicenseIncrease, todayLicenseDecrease, todayMemberIncrease, todayMemberDecrease});
 
    return response.status(200).json({licenseTotal,  memberTotal, licenseSUIPrice, licenseUSDPrice, todayLicenseIncrease, todayLicenseDecrease, todayMemberIncrease, todayMemberDecrease});
}
