import type { MFMessageStatus } from 'types/mf-sdk';
import SingleCheck from 'assets/svgs/single-check.svg';
import DoubleCheck from 'assets/svgs/double-check.svg';
import DoubleCheckGreen from 'assets/svgs/double-check-green.svg';


export function getMessageStatusIcon(status: MFMessageStatus) {
  if (status === 0) {
    return <SingleCheck />;
  }

  if (status === 1) {
    return <DoubleCheck />;
  }

  if (status === 2) {
    return <DoubleCheckGreen />;
  }

  return <SingleCheck />;
}
