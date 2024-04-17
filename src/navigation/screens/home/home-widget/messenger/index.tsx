import React from 'react';
import MessengerWidgetItem from './user-item';


const USERS = [
  {
    id: '0',
    source: require('../../../../../../assets/images/user-one.png'),
    username: 'Vitalik Buterin',
    message: 'Haha! Sasha, that...'
  },
  {
    id: '1',
    source: require('../../../../../../assets/images/user-two.png'),
    username: 'Vitalik Buterin',
    message: 'Haha! Sasha, that...'
  },
  {
    id: '2',
    source: require('../../../../../../assets/images/user-one.png'),
    username: 'Vitalik Buterin',
    message: 'Haha! Sasha, that...'
  },
]


function MessengerWidget() {
  return (
    <>
      {USERS.map(item => (
        <MessengerWidgetItem
          key={item.id}
          source={item.source}
          username={item.username}
          message={item.message}
        />
      ))}
    </>
  );
}

export default MessengerWidget;
