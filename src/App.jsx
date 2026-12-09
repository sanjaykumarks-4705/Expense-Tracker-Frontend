
import { useEffect, useState } from 'react';
import './App.css';
import axios from 'axios';

function App() {

  const [dashboard, setDashboard] = useState({
    total_income : 0,
    total_expense: 0,
    net_balance: 0
  })
  const [entry, setEntry] = useState({
    user_id: '12345',
    entry_type: '1',
    description: '',
    amount: ''
  });
  const [entries, setEntries] = useState([]);
  const [filter, setFilter] = useState(null);
  const [isClicked1, setIsClicked1] = useState(true);
  const [isClicked2, setIsClicked2] = useState(false);
  const [isClicked3, setIsClicked3] = useState(false);


  async function getDashboard(){
    try {
      let response = await axios.post(`http://localhost:5004/api/get/dashboard`,{user_id: entry.user_id});
      let state_data = response.data.data;
      if(!state_data || Object.keys(state_data).length === 0){
        alert("User not found");
        return;
      }
      setDashboard(state_data);
      console.log(Object.keys(state_data).length);
      
    } catch (error) {
      console.log(error);
    }
  }
  
  async function handleChange(e) {
    setEntry({
      ...entry,
      [e.target.name]: e.target.value
    });
  };

  async function getEntries(type = null){
    try {
      const entry_data = await axios.post(`http://localhost:5004/api/get/entry`,
        {user_id: entry.user_id, entry_type: type});
      setEntries(entry_data.data.data);
      // console.log(entries.length);
    } catch (error) {
      console.log(error);
    }
  }

  async function handleSubmit(e){
    try {
      // e.preventDefault();
      const formData = {
        ...entry,
        entry_type: Number(entry.entry_type),
        amount: Number(entry.amount)
      };

      await axios.post(`http://localhost:5004/api/add/entry`,formData);
      setEntry('');
      getDashboard();
      getEntries(filter);
      console.log(formData);
    } catch (error) {
      console.log(error);
    }
  };

  async function handleDelete(id){
    try {
      const state = await axios.post(`http://localhost:5004/api/delete/entry`,{id});
      getEntries();
      getDashboard();
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(()=>{
    getDashboard();
    getEntries();
  },[]);

  return (
    <div className="container">
      <div className="div1">
        <div className="card income">
          <h3>Total Income</h3>
          <h2>₹{dashboard.total_income}</h2>
        </div>
        <div className="card expense">
          <h3>Total Expense</h3>
          <h2>₹{dashboard.total_expense}</h2>
        </div>
        <div className="card balance" style={{backgroundColor : dashboard.net_balance <0 ? "red" : "#1d4ed8"}} >
          <h3>Net Balance</h3>
          <h2 >
            ₹{dashboard.net_balance}</h2>
        </div>
      </div>

      <div className="div2">
        <h2>Create Entry</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="user_id"
            placeholder="User ID"
            value={entry.user_id}
            onChange={handleChange}
            required
          />
          <select
            name="entry_type"
            value={entry.entry_type}
            onChange={handleChange}
          >
            <option value="1">Income</option>
            <option value="2">Expense</option>
          </select>

          <input
            type="text"
            name="description"
            placeholder="Description"
            value={entry.description}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="amount"
            placeholder="Amount"
            value={entry.amount}
            onChange={handleChange}
            min="0.01"
            step="0.01"
            required
          />

          <button type="submit">Submit</button>

        </form>
      </div>

      <div className="div3">
        <div className="buttons">
          <button onClick={() => {setFilter(null); getEntries(null); setIsClicked1(true); setIsClicked3(false); setIsClicked2(false);}}
           style={{backgroundColor: isClicked1 ? 'green': 'blue'}}>
            All Entry History
          </button>
          <button onClick={() => {setFilter(1); getEntries(1); setIsClicked1(false); setIsClicked3(false); setIsClicked2(true);}}
           style={{backgroundColor: isClicked2 ? 'green': 'blue'}}>
            Income History
          </button>
          <button onClick={() =>{ setFilter(2); getEntries(2); setIsClicked1(false); setIsClicked3(true); setIsClicked2(false);}}
           style={{backgroundColor: isClicked3 ? 'green': 'blue'}}>
            Expense History
          </button>
        </div>

        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Description</th>
              <th>Amount</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {entries.length > 0 ? (
              entries.map((item, index) => (
                <tr key={index}>
                  <td>
                    {item.entry_type === 1 ? 'Income' : 'Expense'}
                  </td>
                  <td>{item.description}</td>
                  <td>₹{item.amount}</td>
                  <td><button onClick={()=> handleDelete(item._id)}>Delete</button></td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4">No Entries found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default App;
