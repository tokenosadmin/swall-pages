import { API_HOST } from "lib/api/move";
import { SUI_MIST } from "~/const";

/**
 * Converts a string to an array.
 * If the input is already an array, it returns the input.
 * If the input is a string, it attempts to parse it as JSON.
 * If parsing fails, it returns an array with the string as a single element.
 * 
 * @param input - The input string or array to convert
 * @returns An array
 */
export function stringToArray(input: string | any[]): any[] {
  if (Array.isArray(input)) {
    return input;
  }
  
  if (typeof input === 'string') {
    try {
      const parsed = JSON.parse(input);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch (error) {
      return [input];
    }
  }
  
  return [input];
}

export function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}


export async function checkAuthRecoveryExists (identifiers: string[]) {
  try {
      const response = await fetch(`${API_HOST}/api/recover/getbyidentifiers`, {
          method: 'POST',
          headers: {
          'Content-Type': 'application/json',
          },
          body: JSON.stringify({ identifiers }),
      });
      
      if (!response.ok) {
          throw new Error('Network response was not ok');
      }
      
      const data = await response.json();
      //console.log('data ' + JSON.stringify(data))
      return data
  } catch (error) {
      console.error('Error checking auth recovery:', error);
  }
};

export function convertSUIMistToUSD(suiMIST: number, priceMIST: number) {
  return (Math.round(suiMIST * priceMIST) / (SUI_MIST * SUI_MIST)).toFixed(2)
}

export function convertUSDToSUIMist(usd: number, priceMIST: number) {
  return Math.round(usd * SUI_MIST * SUI_MIST / priceMIST)
}

export function convertSUIMistToSUI(suiMIST: number) {
  return (Math.round(suiMIST) / SUI_MIST).toFixed(2)
}

export function convertSUIToSUIMist(sui: number) {
  return Math.round(sui * SUI_MIST)
}

export function getMultiplier(decimals: number) {
  return Math.pow(10, decimals)
}

export function convertTokenMistToToken(tokenMist: number, decimals: number) {
  return tokenMist / getMultiplier(decimals)
}

export function convertWith2Decimals(tokenMist: number, decimals: number) {
  const token = convertTokenMistToToken(tokenMist, decimals)
  return Math.round(token * 100) / 100
}

export function convertWith4Decimals(tokenMist: number, decimals: number) {
  const token = convertTokenMistToToken(tokenMist, decimals)
  return Math.round(token * 10000) / 10000
}


