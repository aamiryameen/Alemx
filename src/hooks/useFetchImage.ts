import { useEffect, useState } from 'react';
import SDK from 'lib/mirrorfly-sdk';


const initialState = {
  isLoading: false,
  imageUrl: '',
  authToken: '',
};

export function useFetchImage(imageToken: string) {
  const [state, setState] = useState({
    ...initialState,
    isLoading: !!imageToken,
  });

  useEffect(() => {
    getMediaURL();
  }, [imageToken]);

  const getMediaURL = async () => {
    if (!imageToken) {
      if (state.authToken !== initialState.authToken && state.imageUrl !== initialState.imageUrl) {
        setState({ ...initialState });
      }

      return;
    }

    const { data: imageData = {}, statusCode } = await SDK.getMediaURL(imageToken);

    if (statusCode === 200) {
      const { fileUrl, token } = imageData;

      setState({
        isLoading: false,
        imageUrl: fileUrl,
        authToken: token,
      });
    } else {
      setState({ ...initialState });
    }
  };

  return state;
}
