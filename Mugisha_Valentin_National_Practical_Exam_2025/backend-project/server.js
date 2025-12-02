const express = require("express")
const cors = require("cors")
const mysql = require("mysql")
const jwt = require('jsonwebtoken') 

const app = express()
app.use(cors())
app.use(express())
app.use(express.json())
app.use(express.urlencoded({extended:true}))

const db=mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"",
    database:"cwsms",
    multipleStatements:true
})
db.connect((err)=>{
    if (err) {
        throw err;
    }
    else{
        console.log("database are connected")
    }
})

///////////////login backend///////////

app.post('/login',(req,res) => {
    const { username,password } = req.body;
    console.log(username,password)

    if(!username || !password){
        res.status(400).json({message: 'Please fill the credentials'})
    }
    else{
        const sql = 'SELECT * FROM user WHERE username = ?'

     db.query(sql,[username],(err,result) => {
            if(err){
               res.status(500).json({message: 'Server error'})
            }
    else{   
        if(result.length === 0){
                    console.log('Invalid credentials')
                    res.status(400).json({message: 'Invalid credentials'})
                }
     else{
          const user = result[0]

        if(password == user.password){
        console.log('login successful')
    
        const token = jwt.sign({id: user.id},'yeweeee',{expiresIn: '24h'})
        res.json({message: 'Loged in succecfully',token})
        }
    else{
        console.log('invalid credentals')
        res.json({message: 'Invalid credentials'})
        }
         }
    
         }
     })
    }

 })


////////////insert into car table///////

app.post('/car/insert', (req, res) => {
  const { PlateNumber, CarType, CarSize, DriverName, PhoneNumber } = req.body;
  
  const query = `
    INSERT INTO car (PlateNumber, CarType, CarSize, DriverName, PhoneNumber)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(query, [PlateNumber, CarType, CarSize, DriverName, PhoneNumber], (err, result) => {
    if (err) {
      console.error('Error inserting car:', err);
      return res.status(500).json({ error: 'Database insert failed' });
    }
    res.status(201).json({ message: 'Car inserted successfully', carId: result.insertId });
  });
});

///////// SElect data into table of Car////////



app.get('/car/select', (req, res) => {
  const query = 'SELECT * FROM car';

  db.query(query, (err, results) => {
    if (err) {
      console.error('Error retrieving cars:', err);
      return res.status(500).json({ error: 'Failed to retrieve car data' });
    }
    res.status(200).json(results);
  });
});

////////Delet of car table////////////////

app.delete('/car/delete/:id', (req, res) => {
  const { id } = req.params;

  const query = 'DELETE FROM car WHERE id = ?';

  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error deleting car:', err);
      return res.status(500).json({ error: 'Failed to delete car' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Car not found' });
    }

    res.json({ message: 'Car deleted successfully' });
  });
});

/////////update into car//////

app.put('/car/update/:id', (req, res) => {
  const { id } = req.params;
  const { DriverName, PhoneNumber, CarType, CarSize, PlateNumber } = req.body;

  const query = `
    UPDATE car 
    SET DriverName = ?, PhoneNumber = ?, CarType = ?, CarSize = ?, PlateNumber = ? 
    WHERE id = ?
  `;

  db.query(
    query,
    [DriverName, PhoneNumber, CarType, CarSize, PlateNumber, id],
    (err, result) => {
      if (err) {
        console.error('Error updating car:', err);
        return res.status(500).json({ message: 'Failed to update car' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Car not found' });
      }

      res.json({ message: 'Car updated successfully' });
    }
  );
});

///////selct update car////////

app.get('/car/select/:id', (req, res) => {
  const { id } = req.params;

  const query = 'SELECT * FROM car WHERE id = ?';
  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error fetching car:', err);
      return res.status(500).json({ message: 'Failed to fetch car' });
    }

    if (result.length === 0) {
      return res.status(404).json({ message: 'Car not found' });
    }

    res.json(result[0]); 
  });
});


//////////insert into packagetable///////
app.post('/package/data', (req, res) => {
  const { PackageNumber, PackageName, PackageDescription, PackagePrice } = req.body;

  const sql = `
    INSERT INTO package (PackageNumber, PackageName, PackageDescription, PackagePrice)
    VALUES (?, ?, ?, ?)
  `;

  db.query(
    sql,
    [PackageNumber, PackageName, PackageDescription, PackagePrice],
    (err, result) => {
      if (err) {
        console.error('Error inserting package:', err);
        return res.status(500).json({ message: 'Failed to add package.' });
      }
      res.status(201).json({ message: 'Package added successfully.' });
    }
  );
});
//////////select data into package table////////

app.get('/package/select', (req, res) => {
  const query = 'SELECT * FROM package';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching packages:', err);
      return res.status(500).json({ message: 'Failed to fetch packages' });
    }
    res.json(results);
  });
});


///////delete package data///////



////////////update data in into package table////////
app.put('/package/update/:id', (req, res) => {
  const { id } = req.params;
  const { PackageNumber, PackageName, PackageDescription, PackagePrice } = req.body;

  const sql = `
    UPDATE package
    SET PackageNumber = ?, PackageName = ?, PackageDescription = ?, PackagePrice = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [PackageNumber, PackageName, PackageDescription, PackagePrice, id],
    (err, result) => {
      if (err) {
        console.error('Failed to update package:', err);
        return res.status(500).json({ error: 'Failed to update package' });
      }
      res.json({ message: 'Package updated successfully' });
    }
  );
});

/////slect into update into package////
app.delete('/package/delete/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'DELETE FROM package WHERE id = ?'; 
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error('Error deleting package:', err);
      return res.status(500).json({ error: 'Failed to delete package' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Package not found' });
    }

    res.json({ message: 'Package deleted successfully' });
  });
});

///////select in into packckage to update//////


app.get('/package/select/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'SELECT * FROM package WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error('Error fetching package by ID:', err);
      return res.status(500).json({ error: 'Server error' });
    }

    if (result.length === 0) {
      return res.status(404).json({ error: 'Package not found' });
    }

    res.json(result[0]);
  });
});

//////////insert into payment table///

app.post('/payment/insert', (req, res) => {
  const { paymentnumber, amountpaid, paymentdate } = req.body;

  const sql = 'INSERT INTO payment (paymentnumber, amountpaid, paymentdate) VALUES (?, ?, ?)';
  db.query(sql, [paymentnumber, amountpaid, paymentdate], (err, result) => {
    if (err) {
      console.error('Error inserting payment:', err);
      return res.status(500).json({ error: 'Failed to insert payment' });
    }
    res.status(201).json({ message: 'Payment inserted successfully', id: result.insertId });
  });
});

/////////select data into payment table////////

app.get('/payment/select', (req, res) => {
  const sql = 'SELECT * FROM payment';

  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching payments:', err);
      return res.status(500).json({ error: 'Failed to retrieve payments' });
    }
    res.json(results); // send data to the frontend
  });
});

/////Select into servicepackage/////////

app.get('/servicepackage/select', (req, res) => {
  const query = 'SELECT * FROM servicepackage';

  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching service packages:', err);
      return res.status(500).json({ error: 'Failed to retrieve service packages' });
    }
    res.json(results); // send data to frontend
  });
});

//////insert into servicepackge table//// 

app.post('/servicepackage/insert', (req, res) => {
  const { servicedate, recordnumber } = req.body;

  if (!servicedate || !recordnumber) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const query = 'INSERT INTO servicepackage (servicedate, recordnumber) VALUES (?, ?)';
  db.query(query, [servicedate, recordnumber], (err, result) => {
    if (err) {
      console.error('Error inserting service package:', err);
      return res.status(500).json({ error: 'Database insert failed' });
    }

    res.status(201).json({ message: 'Service package inserted successfully', id: result.insertId });
  });
});


////////////////Report///////
app.get('/Report', (req, res) => {
  const sql = `
    SELECT * FROM package;
    SELECT * FROM car;
    SELECT * FROM servicepackage;
    SELECT * FROM payment;
  `;

  db.query(sql, [1, 2, 3, 4], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    res.json({
      packages: results[0],
      cars: results[1],
      services: results[2],
      payments: results[3],
    });
  });
});



app.listen(5000,()=>{
    console.log("Server connection");
})