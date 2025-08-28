import { useState } from "react";
import "./App.css";

const initialFriends = [
  {
    id: 118836,
    name: "Clark",
    image: "https://i.pravatar.cc/48?u=118836",
    balance: -7,
  },
  {
    id: 933372,
    name: "Sarah",
    image: "https://i.pravatar.cc/48?u=933372",
    balance: 20,
  },
  {
    id: 499476,
    name: "Anthony",
    image: "https://i.pravatar.cc/48?u=499476",
    balance: 0,
  },
];
function Button({ onClick, children }) {
  return (
    <button className="button" onClick={onClick}>
      {children}
    </button>
  );
}

export default function App() {
  const [showAddFriends, setShowAddFriends] = useState(false);
  const [items, setItems] = useState(initialFriends); //we mention it here as it is a common parent to both
  const [selectedFriend, setselectedFriend] = useState(null); //we need this state as we need the friend object for select button as well as its details for split form

  function handleAddItems(item) {
    // setItems((item) => items.push(item)); here we cannot do this as state is an immutable property
    setItems((items) => [...items, item]); //therefore, we can use the spread operator to create a new array
    setShowAddFriends(false);
  }

  function HandleShowAdd() {
    setShowAddFriends((showAddFriends) => !showAddFriends);
  }
  function handleSelect(friend) {
    setselectedFriend((cur) => (cur?.id === friend.id ? null : friend)); //we dont need truth and false here,instead we provide the friend object when select is clicked (which is true) so that object is also passed and splitform is also opened(as value changes to true)
    setShowAddFriends(false);
  }

  function handleSplit(value) {
    //we need this to update balance as we click submit in split form

    setItems((friends) =>
      friends.map((friend) =>
        friend.id === selectedFriend.id
          ? { ...friend, balance: friend.balance + value }
          : friend
      )
    );
    setselectedFriend(null);
  }

  return (
    <>
      <header className="header">Eat-n-Split</header>
      <div className="app">
        <div className="sidebar">
          <FriendsList
            friends={items}
            onSelection={handleSelect}
            selectedFriend={selectedFriend}
          />
          {/*we add selected friend here also as we need it in friend component for styling*/}
          {showAddFriends && <FormAddFriend onAdd={handleAddItems} />}
          <Button onClick={HandleShowAdd}>
            {showAddFriends ? "close" : "Add Friend"}
          </Button>
        </div>
        {selectedFriend && (
          <FormSplitBill
            selectedFriend={selectedFriend}
            onSplit={handleSplit}
            key={selectedFriend.id}
          />
        )}
      </div>
    </>
  );
}

function FriendsList({ friends, onSelection, selectedFriend }) {
  return (
    <ul>
      {friends.map((friend) => (
        <Friend
          friend={friend}
          key={friend.id}
          onSelection={onSelection}
          selectedFriend={selectedFriend}
        />
      ))}
    </ul>
  );
}

function Friend({ friend, onSelection, selectedFriend }) {
  const isSelected = selectedFriend?.id === friend.id; //we do this to confirm is selected is the friend,aslo we use ? here as if selectedfriend is null,it will not execute
  return (
    <li className={isSelected ? "selected" : ""}>
      <img src={friend.image} alt={friend.name}></img>
      <h3>{friend.name}</h3>
      {friend.balance < 0 && (
        <p className="red">
          You owe {friend.name} {Math.abs(friend.balance)}$
        </p>
      )}
      {friend.balance > 0 && (
        <p className="green">
          {friend.name} owes you {Math.abs(friend.balance)}$
        </p>
      )}
      {friend.balance === 0 && (
        <p className="grey">you and {friend.name} are even</p>
      )}
      <Button onClick={() => onSelection(friend)}>
        {isSelected ? "close" : "select"}
      </Button>{" "}
      {/*here we pass the friend object through the function*/}
    </li>
  );
}
function FormAddFriend({ onAdd }) {
  const [image, setImage] = useState("https://i.pravatar.cc/48");
  const [name, setName] = useState("");

  function handleOnSubmitAdd(e) {
    e.preventDefault();

    const id = crypto.randomUUID();

    if (!name || !image) return;

    const newItem = { id, name, image: `${image}?=${id}`, balance: 0 };
    console.log(newItem);
    onAdd(newItem);
    setImage("https://i.pravatar.cc/48");
    setName("");
  }

  return (
    <form className="form-add-friend" onSubmit={handleOnSubmitAdd}>
      <label>👯Friend Name</label>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
      ></input>

      <label>🌁Image URL</label>
      <input
        type="text"
        value={image}
        onChange={(e) => setImage(e.target.value)}
      ></input>

      <Button>Add</Button>
    </form>
  );
}

function FormSplitBill({ selectedFriend, onSplit }) {
  const [billValue, setBillValue] = useState("");
  const [yourBalance, setYourBalance] = useState("");
  const [paidBy, setPaidBy] = useState("user");

  const friendBalance =
    billValue !== "" && yourBalance !== "" ? billValue - yourBalance : "";

  function handleOnSubmitSplit(e) {
    e.preventDefault();
    if (!billValue || !yourBalance) return;
    if (paidBy === "user") {
      // friend owes you their part
      onSplit(friendBalance);
    } else {
      // you owe friend your part
      onSplit(-yourBalance);
    }
  }

  return (
    <form className="form-split-bill" onSubmit={handleOnSubmitSplit}>
      <h2>Split a bill with {selectedFriend.name}</h2>

      <label>Bill Value💰</label>
      <input
        type="text"
        value={billValue}
        onChange={(e) => setBillValue(+e.target.value)}
      ></input>

      <label>Your expense💵</label>
      <input
        type="text"
        value={yourBalance}
        onChange={(e) =>
          setYourBalance(
            +e.target.value > billValue ? yourBalance : +e.target.value
          )
        }
      ></input>

      <label>{selectedFriend.name}'s expense💵</label>
      <input type="text" value={friendBalance} disabled></input>

      <label>Who is paying the bill?</label>
      <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
        <option value="user">You</option>
        <option value="friend">{selectedFriend.name}</option>
      </select>
      <Button>Split Bill</Button>
    </form>
  );
}
