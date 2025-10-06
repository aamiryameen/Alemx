import { cssInterop } from 'nativewind';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

// Tell NativeWind to map the "style" prop for Tailwind support
const StyledSheetModal = cssInterop(BottomSheetModal,{
    className:'style'
})

export default StyledSheetModal;
