import client from 'lib/utils/client';

export async function changeCloseFriends(data: { user_ids: string[] }) {
  console.log('data>>>>>>>>>>>>>>>>><<<<<<<<<<<<<<<', data);
  
  // Transform user_ids to friend_id as required by API
  const requestData = {
    friend_id: data.user_ids
  };
  
  console.log('requestData>>>>>>>>>>>>>>>><<<<<<<<<<<<<<<', requestData);
  
  const res = await client.post('/close-friends/add', requestData);
  console.log('res>>>>>>>>>>>>>>>><<<<<<<<<<<<<<<', res);

  return res.data;
}
