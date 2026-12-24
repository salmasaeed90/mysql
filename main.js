const mysql2 = require('mysql2/promise');
const express = require('express');
const app = express();
require('dotenv').config();
app.use(express.json);

const db = mysql2.createPool({
    host:"localhost",
    port:3306,
    user:"root",
    password:"",
    database:"retail_store"
})


//test database connection
async function testdb(){
    try {
        await db.query('select 1 from products');
        console.log('db connected ');
        
    } catch (error) {
        console.log('db connection faild');
        console.log(error);
        
    }
}
testdb()

///////////////////////////////////////////////code////////////////////////////////////////

//create a products

app.post('/products',async(req,res,next)=>{
  
		
    const {productName,stockQuantity,price,supplier_id} = req.body;

    //check if product exist
    const searchQuery = `
    SELECT productId from products 
    where 
    productName = ? AND 
    stockQuantity =? AND 
    price =? AND 
    supplier_id =? AND `;

    const [result] = await db.execute(searchQuery,[productName,stockQuantity,price,supplier_id]);
     
   if(result.length > 0){
     res.status(409).json({msg:'product already exist'});
     return ;
    }


    //create product
    const insertQuery = `INSERT INTO products(productName,stockQuantity,price,supplier_id ) VALUES(?,?,?,?)`;
    const [productsResults]= await db.execute(insertQuery, [productName,price,supplier_id]);
    res.status(201).json({ msg:'product created',productsResults}); 

})

//Retrieve all products

app.get('/products',async (req,res,next)=>{

    const searchQuery =`SELECT * FROM products `;
    const [result]= await db.execute(searchQuery);

    result.length === 0
        ? res.status(404).json({msg:'product not exists'})
        : res.status(200).json({msg:'Done', result});



})

//Retrieve product by id

app.get('/products/:id',async(req,res,next)=>{
    const id = req.params.id;
    const searchQuery =`SELECT * FROM products where products.productId = ?`;
    const [result]= await db.execute(searchQuery,[id]);

    result.length === 0
        ? res.status(404).json({msg:'product not exists'})
        : res.status(200).json({msg:'Done', result});

})

// update product

app.put('/products/:id',async(req,res,next)=>{
    const id = req.params.id;
    const {productName,stockQuantity,price ,supplier_id} = req.body;

    const serachQuery = `UPDATE products 
    set productName =?, stockQuantity= ?, price =?, supplier_id =? 
     where productId = ?`;

    const [result] = await db.execute(serachQuery,[productName,stockQuantity,price ,supplier_id,id]);
    
    result.affectedRows
    ? res.status(200).json({msg:'product updated', result})
    : res.status(404).json({msg:'product not found'})

})	

//delete product by id

app.delete('/products/:id',async (req,res,next)=>{
    const id = req.params.id;
    const serachQuery = `DELETE from products where productId = ?`
    const [result] = await db.execute(serachQuery,[id]);

    result.affectedRows
        ? res.status(200).json({msg:'product deleted', result})
        : res.status(404).json({msg:'product not found'})

})

//add category for product table
app.post('/products/category',async(req,res,next)=>{
    const query = ` 
      ALTER TABLE products
      ADD COLUMN category VARCHAR(100)`;
    const result = await db.execute(query);
    res.status(201).json({msg:'category column added successfully'})
})
//Remove the Category column
app.delete('/products/category',async(req,res,next)=>{
    const query = ` 
      ALTER TABLE products
      DROP category `;
    const result = await db.execute(query);
    res.status(201).json({msg:'category column added successfully'})
})

//Add a NOT NULL constraint to ProductName
app.post('/products', async(req,res,next)=>{
    const query = `ALTER TABLE products CHANGE COLUMN  contactNumber NOT NULL`;
    const result = await db.execute(query);
    res.status(200).json({msg:"Done"})

})

// Insert the following three products, all provided by 'FreshFoods':
// i. 'Milk' with a price of 15.00 and stock quantity of 50.
// ii. 'Bread' with a price of 10.00 and stock quantity of 30.
// iii. 'Eggs' with a price of 20.00 and stock quantity of 40

app.post('/products', async (req,res,next)=>{
    //check  if 'FreshFoods' supplier exist or not

    const searchQuery = `SELECT supplierId FROM suppliers WHERE supplierName =?`
    const [supplierResult] = await db.execute(searchQuery,['FreshFoods']);
    if(supplierResult.length === 0){
        res.status(404).json({msg:"supplier not found"});
        return;
    }
   
    const supplierId = supplierResult[0].supplierId;
    //add product to supplier //productName,stockQuantity,price,supplier_id
    //milk
    const query_1 = `INSERT INTO products (productName,stockQuantity,price,supplier_id) VALUES (?,?,?,?)`;
    const result_1 = await db.execute(query_1,['Milk','50','15.00',supplierId]);
    // res.status(200).json({msg:"product 'Milk' added successfuly",result_1})
    //bread
    const query_2 = `INSERT INTO products (productName,stockQuantity,price,supplier_id) VALUES (?,?,?,?)`;
    const result_2 = await db.execute(query_2,['Bread','30','10.00',supplierId]);
    // res.status(200).json({msg:"product 'Bread' added successfuly",result_2})
     //Egg
    const query_3 = `INSERT INTO products (productName,stockQuantity,price,supplier_id) VALUES (?,?,?,?)`;
    const result_3 = await db.execute(query_3,['Egg','40','20.00',supplierId]);


    res.status(200).json({
        msg:"products added successfuly",
        results:{
            Milk:result_1,
            Bread:result_2,
            Egg:result_3,
        }})
})

//7. Create an API endpoint to update the price of 'Bread' to 25.00. (0.5 Grade)

app.put('/products/:productName', async (req,res,next)=>{
    const product = req.params.productName;
    const query = `UPDATE products SET price =?  WHERE productName = ?` ;
    const [result] = await db.execute(query,[25.00,product]);

    result.affectedRows
        ?   res.status(200).json({msg:"product updated succcessfly",result})
        :   res.status(400).json({msg:"product not found"})
    
})


//8. Create an API endpoint to delete the product 'Eggs'. (0.5 Grade)
app.delete('/products/:productName', async (req,res,next)=>{
    const product = req.params.productName;

    //check if product exist or not
    const productQuery = `SELECT productId from products where productName = ?` ;
    const [productResult] = await db.execute(productQuery,[product]);

    if (productResult.length === 0){
        res.status(404).json({msg:"product not found"});
        return;
    }

    const productId = productResult[0].productId;
    const deleteProdQuery = `DELETE FROM products WHERE productId = ?`        
    const result = await db.execute(deleteProdQuery,[productId]);

    res.status(200).json({msg:"product deleted succcessfly",result})
    
})

//9. Create a reporting endpoint to retrieve the total quantity sold for each product using SQL aggregate functions. (0.5 Grade)
app.get('/reports/products-sales', async(req,res,next)=>{
    //select products and join them with sales table
    //collect all sales for each product using SUM
    //select products which have no sales using COALESCE
    //using GROUP BY to select all sales for one product
    const query = `SELECT
    products.productName,
    COALESCE(SUM(sales.quantitySold), 0) AS totalQuantitySold
    FROM products
    LEFT JOIN sales
    ON products.productId = sales.product_id
    GROUP BY products.productId, products.productName;`

    const [result] = await db.execute(query);
    res.status(200).json({msg:"Done", result})
})
// 10. Create a reporting endpoint to retrieve the product with the highest stock quantity. (0.5 Grade)
app.get('/reports/products-stock', async(req,res,next)=>{
    //stockQuantity
    // const query = `SELECT
    // productName
    // products.stockQuantity,
    // MAX(products.stockQuantity) AS highestStock
    // FROM products `
    const query =
    `SELECT
        productName,
        stockQuantity
    FROM products
    ORDER BY stockQuantity DESC
    LIMIT 1`;//return one product

    const [result] = await db.execute(query);
    res.status(200).json({msg:"Done", result})
})

//12. Create a reporting endpoint to retrieve all products that have never been sold. (0.5 Grade)

app.get('/reports/unsold-products', async(req,res,next)=>{
    const query = `SELECT
    products.productName
    FROM products
    LEFT JOIN sales
    ON products.productId = sales.product_id
    WHERE sales.product_id IS NULL;`

    const [result] = await db.execute(query);
    res.status(200).json({msg:"Done", result})
})


/////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////
 /////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////
//create a supplier

app.post('/suppliers',async(req,res,next)=>{
    const {supplierName,supplierPhone}  =req.body;
    //check if suppliers exist
    const searchQuery =  `
    SELECT supplierId from suppliers 
    where 
    supplierName = ? AND 
    supplierPhone =? AND `;
    const [result] = await db.execute(searchQuery,[supplierName ,supplierPhone]);
     if(result.length > 0){
     res.status(409).json({msg:'supplier already exist'});
     return ;
    }

    //create supplier
    const insertQuery = `INSERT INTO suppliers(supplierName,supplierPhone) VALUES(?,?)`;
    const [suppliersResult] = await db.execute(insertQuery,[supplierName,supplierPhone]);
    res.status(201).json({msg:'supplire created',suppliersResult})




})

//Retrieve all suppliers

app.get('/suppliers',async(req,res,next)=>{
    const searchQuery = `SELECT * FROM suppliers `;
    const [result]= await db.execute(searchQuery);

      result.length === 0
        ? res.status(400).json({msg:'suppliers not exists'})
        : res.status(200).json({msg:'Done', result});

})

//Retrieve supplier by Id
app.get('/suppliers/:id', async (req,res,next)=>{
    const id = req.params.id;
    const searchQuery = `SELECT * FROM suppliers WHERE suppliers.supplierId = ?`
    const [result] = await db.execute(searchQuery,[id]) ;
    result.length === 0
        ? res.status(404).json({msg:'supplier not exists'})
        : res.status(200).json({msg:'Done', result});


})

//update supplier
app.put('/suppliers/:id',async(req,res,next)=>{
    const id = req.params.id;

    const {supplierName,supplierPhone} = req.body;

    const searchQuery = `UPDATE suppliers
    set supplierName=?,supplierPhone=?
    WHERE supplierId =?`;
    const [result] = await db.execute(searchQuery,[supplierName,supplierPhone,id]) ;
    result.affectedRows
    ? res.status(200).json({msg:'supplier updated', result})
    : res.status(404).json({msg:'supplier not found'})


})	

//delete supplier by id

app.delete('/suppliers/:id',async(req,res,next)=>{
    const id =req.params.id;
    //check if supplier has products
    const query = `SELECT productId 
    FROM products
    WHERE supplier_id =?`;
    const [products]= await db.execute(query,[id]);
    if(products.length > 0){
        res.status(409).json({msg:'cannot delete supplier because he has products'});
        return;
    }

  //IF supplier dosent have products

    const searchQuery =  `DELETE FROM suppliers WHERE supplierId =?`;
    const [result] = await db.execute(searchQuery,[id]);
    result.affectedRows
        ? res.status(200).json({msg:'supplier deleted', result})
        : res.status(404).json({msg:'supplier not found'})

})


//Change ContactNumber to VARCHAR(15).

app.post('/suppliers', async (req,res,next)=>{
    const query = `ALTER TABLE suppliers CHANGE COLUMN supplierPhone contactNumber VARCHAR(15)`;
    const [result] = await db.execute(query);
    res.status(200).json({msg:"supplier contact number changed"})
})

//Add a supplier with the name 'FreshFoods' and contact number '01001234567'

app.post('/products', async(req,res,next)=>{
    const query = `INSERT INTO suppliers (supplierName, contactNumber) VALUES ('FreshFoods','01001234567')`;
    const result = await db.execute(query);
    res.status(200).json({msg:"supplier added successfuly"})

})

//11. Create a reporting endpoint to retrieve suppliers whose names start with 'F'. (0.5 Grade)
app.get('/reports/suppliers', async (req,res,next)=>{

    const query = `SELECT supplierName FROM suppliers WHERE supplierName LIKE 'F%'`;
    const [result] = await db.execute(query);
   
    res.status(200).json({msg:"Done",result})

})

/////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////
//Record a sale

app.post('/sales',async(req,res,next)=>{

    const {quantitySold,sale_date,product_id}  =req.body;
    //check if sale exist
    const searchQuery =  `
    SELECT saleId from sales 
    where 
    quantitySold =? AND
    sale_date = ? AND 
    product_id =?`;
    const [result] = await db.execute(searchQuery,[quantitySold,sale_date,product_id]);
     if(result.length > 0){
     res.status(409).json({msg:'sale already exist'});
     return ;
    }

    //create sale
    const insertQuery = `INSERT INTO sales(quantitySold,sale_date,product_id) VALUES(?,?,?)`;
    const [salesResult] = await db.execute(insertQuery,[quantitySold,sale_date,product_id]);
    res.status(201).json({msg:'sale created',salesResult})

})

//Retrieve all sales

app.get('/sales',async(req,res,next)=>{
    const searchQuery = `SELECT * FROM sales `;
    const [result]= await db.execute(searchQuery);

    res.status(200).json({msg:'Done', result});

})
//get sale by id
app.get('/sales/:id', async (req,res,next)=>{
    const id = req.params.id;
    const searchQuery = `SELECT * FROM sales WHERE sales.saleId = ?`
    const [result] = await db.execute(searchQuery,[id]) ;
    result.length === 0
        ? res.status(404).json({msg:'sale not exists'})
        : res.status(200).json({msg:'Done', result});


})

//Retrieve sales for a specific product
app.get('/sales/product/:productId', async (req, res, next) => {
    const prodId = req.params.productId;
    const serachQuery = `SELECT * FROM sales WHERE product_id = ?`
    const [result] = await db.execute(serachQuery,[prodId])

    res.status(200).json({msg:'Done', result})
})

//Add a record for the sale of 2 units of 'Milk' made on '2025-05-20'
app.post('/sales/milk', async(req,res,next)=>{
    //quantitySold,sale_date,product_id
    //check product milk if exist or not
    const productQuery = `SELECT productId FROM products WHERE productName =?`;
    const [productResult] = await db.execute(productQuery,['milk']);

    if (productResult.length === 0){
        res.status(404).json({msg:"product not found"});
        return;
    }

    const productId = productResult[0].productId;
    //add sale record
    const query = `INSERT INTO sales (quantitySold,sale_date,product_id) VALUES (?,?,?)`;
    const result = await db.execute(query,['2','2025-05-20',productId]);
    res.status(200).json({msg:"sale added successfuly",result})

})

// 13. Create a reporting endpoint to retrieve all sales including: (0.5 Grade)
// ● Product name
// ● Quantity sold
// ● Sale date using SQL JOIN operations

app.get('/report/sales-products', async (req,res,next)=>{

    const query = ` 
    SELECT 
        products.productName ,
        sales.quantitySold ,
        sales.sale_date  
    FROM products 
    JOIN sales 
        ON products.productId = sales.product_id`;
    
    const [result] = await db.execute(query);
    res.status(200).json({msg:"Done", result})


})

/////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////////////////////////////////
//store_manager



//check if user is admin or not
const adminAuth = (req,res,next)=>{

    if(!req.user || req.user.role !== "admin"){
        res.status(403).json({msg:"access for admin only"})
    }
    next();

}

// 14. Create a SQL script or secure administrative endpoint to create a MySQL user named store_manager and grant the
// following permissions on all tables: (0.5 Grade)
// ● SELECT
// ● INSERT
// ● UPDATE

app.post('/admin/create-store-manager',adminAuth, async (req,res,next)=>{
    //get user password and databasename
    const password = process.env.STORE_MANAGER_PASSWORD;
    const database = process.env.DB_NAME; 


    //check if configuration is true or not
    if(!password || !database){
        res.status(500).json({msg:"configuration is missing"})
    };


    // const query= `
    // CREATE users 'store_manager'
    // IDENTIFIED BY 'password-store-manager'
    // GRANT SELECT INSERT UPDATE
    // ON retai_store
    // TO 'store_manager';`

    const createUserQuery = `CREATE users 'store_manager'
    IDENTIFIED BY = ?`
    const userResult = await db.query(createUserQuery,[password]);


    const permissionsQuery =`
    GRANT SELECT INSERT UPDATE
    ON \`${database}\`.*
    TO 'store_manager'`
    const permissionsResult = await db.query(permissionsQuery);

    res.status(200).json({msg:'create store manager successfuly'})

})


// 15. Revoke the UPDATE permission from “store_manager”. (0.5 Grade)
app.delete('/admin/store-manager/update-permission',adminAuth, async (req,res,next)=>{
   
    const database = process.env.DB_NAME; 

    //revoke update permission on store manager
    const permissionsQuery =`
    REVOKE UPDATE
    ON \`${database}\`.*
    TO 'store_manager'`
    const permissionsResult = await db.query(permissionsQuery);

    res.status(200).json({msg:'revoke update permission on store manager'})

})


app.post('/admin/store-manager/delete-permission',adminAuth, async (req,res,next)=>{
   
    const database = process.env.DB_NAME; 

    const permissionsQuery =`
    REVOKE UPDATE
    ON \`${database}\`.sales
    TO 'store_manager'`
    const permissionsResult = await db.query(permissionsQuery);

    res.status(200).json({msg:'add permission delete on store manager'})

})

///////////////////////////////////////////////code////////////////////////////////////////

//not found response

app.all('/*d', (req,res)=>{
    res.status(404).json({msg:`YOUR URL ${req.url} IS INVALID`})
})

//ERROR HANGLLING
app.use((error, req,res,next)=>{
    res.status(500).json({
        errMsg:error.message,
        stack:error.stack,
        extra:error.cause
    })
})



//error middlewere
app.listen(3000, ()=>{
    console.log('server is running on port 3000');
    
})