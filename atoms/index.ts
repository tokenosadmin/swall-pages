import {atom} from 'jotai';
import {atomWithStorage} from 'jotai/utils'
import { Keys } from 'types/index';


//export const identifiersAtom = atomWithStorage<any[] | undefined>('identifiers', undefined);

export const keysAtom = atomWithStorage<Keys | undefined>('keys', undefined);

export const multiSigAtom = atomWithStorage<string | undefined>('multisigAddress', undefined);
