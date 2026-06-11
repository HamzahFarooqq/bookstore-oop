

class Book {
    constructor(id, title, author, price, stock) {
        this.id = id;
        this.title = title;
        this.author = author;
        this.price = price;
        this.stock = stock;
        this.sold = 0;
        this.isEditing = false;        
    }

    purchase(quantity) {
        if (this.stock > 0) {
            this.stock = this.stock - quantity;
            this.sold = this.sold + quantity;
            return true;
        }
        return false;
    }
    
}



class Inventory {
    constructor() {
        this.books = [];
    }

    addBook(book) {
        this.books.push(book);
    }

    getAllBooks() {
        return this.books;
    }

    findBook(id) {
        return this.books.find(book => book.id == id);
    }

    deleteBook(id){
        const remainingBooks = this.books.filter(book => book.id != id);
        this.books = remainingBooks;
        return this.books;
    }

    createBook(book){
        this.books.push(book);
    }

    searchBook(keyword) {                
        const results = this.books.filter(book => {
                const match = book.title.toLowerCase().includes(keyword.toLowerCase());

                if(!match){
                    const author = book.author.toLowerCase().includes(keyword.toLowerCase());
                    return author;
                } else {
                    return match;
                }
        });
        
        return results;
    }
        
}


class BookStore {

    constructor(inventory) {
        this.inventory = inventory;        
        this.bindEvents();
        this.populateSelectField();
        this.renderBestSelling();
    }          
    

    bindEvents() {       
        // Search textbox
        document.getElementById("search").addEventListener("keyup",this.handleSearch.bind(this));        
        // document.getElementById("book-container").addEventListener("click",this.handleBookClick.bind(this));
        document.getElementById("book-container").addEventListener('click', this.handleDeleteClick.bind(this));
        document.getElementById("submit").addEventListener('click', this.handleBookCreate.bind(this));
        document.getElementById("buy-btn").addEventListener('click', this.handleBookBuy.bind(this));
        document.getElementById("book-container").addEventListener('click', this.handleUpdateBook.bind(this));
        // document.getElementById("book-container").addEventListener('click', this.handleEditSave.bind(this));
    }

    handleSearch(event) {     
        const results = this.inventory.searchBook(event.target.value); 
        this.renderBooks(results);          
    }

    renderBooks(books = this.inventory.getAllBooks()) {
       
        const container = document.getElementById("book-container");                     
        container.innerHTML = "";
        
        books.forEach(book => { 

            if(book.isEditing){
                 container.innerHTML += `
                    <tr>
                        <td>${book.id}</td>
                        <td>
                            <input type="text" id="title-${book.id}" value="${book.title}">
                        </td>

                        <td>
                            <input type="text" id="author-${book.id}" value="${book.author}">
                        </td>

                        <td>
                            <input type="number" id="price-${book.id}" value="${book.price}">
                        </td>

                        <td>
                            <input type="number" id="stock-${book.id}" value="${book.stock}">
                        </td>

                        <td><input type="number" id="sold-${book.id}" value="${book.sold}"></td>
                
                        <td>                                                    
                            <button
                                class="btn btn-success update-btn"
                                data-id="${book.id}">
                                save
                            </button>                         
                        </td>
                    </tr>
                `;
            } else {

                container.innerHTML += `
                    <tr>
                        <td>${book.id}</td>
                        <td>${book.title}</td>
                        <td>${book.author}</td>
                        <td>$${book.price}</td>
                        <td>${book.stock}</td>
                        <td>${book.sold}</td>
                        <td>                        
                            <button
                                class="btn btn-danger delete-btn"
                                data-id="${book.id}">
                                Delete
                            </button>
                            <button
                                class="btn btn-warning update-btn"
                                data-id="${book.id}">
                                Update
                            </button>                         
                        </td>
                    </tr>
                `;
            }
        });
    }


    handleBookBuy(event) {       
        event.preventDefault();
        const form = document.getElementById('buy-book-form');
        const formData = new FormData(form); 
        const bookId = Number(formData.get('book'));
        const quantity = parseInt(formData.get('quantity'), 10); 
        const book = this.inventory.findBook(bookId);
        const stock = book.stock;
        // console.log(typeof(quantity));
        // return;

        if( !quantity || quantity <= 0 ){
            alert('add valid number');
            return;
        } 

        if( stock == 0 ){
            alert('out of stock');
        } else if( quantity > stock ){
            alert(`Quantity is High. This book has ${stock} items in stock.`);            
        } else {
            book.purchase(quantity);
            alert(`book purchased. Thank you.`);
            this.renderBooks();
            this.renderBestSelling();
        }
    }

    handleDeleteClick(event){
        if(event.target.classList.contains('delete-btn')){
            const bookId =  Number(event.target.dataset.id);            
            const $remainingBooks = this.inventory.deleteBook(bookId);
            this.renderBooks($remainingBooks);
            this.populateSelectField();
            this.renderBestSelling();
        }
    }

    handleBookCreate(event){
        event.preventDefault();
        // const id = document.getElementById('id').value;
        const title = document.getElementById('title').value;
        const author = document.getElementById('author').value;
        const price = Number(document.getElementById('price').value);
        const stock = parseInt(document.getElementById('stock').value, 10);        
        const id = this.inventory.getAllBooks().length + 1;

        if(!title || !author || !price || price<0 || !stock || stock<0 ){
            alert('please enter valid data in input fields !!!');
            return;
        }

        const book = new Book(id, title, author, price, stock);

        const allBooks = this.inventory.createBook(book);
        this.renderBooks();
        document.getElementById("book-form").reset();
        this.populateSelectField();
        this.renderBestSelling();        
    }

    handleUpdateBook(e){
        if(e.target.classList.contains('btn-warning')){
        
            const bookId = e.target.dataset.id;
            const book = this.inventory.findBook(bookId);
            if(!book.isEditing){
                book.isEditing = true;
                this.renderBooks();
            }
        } 
        
        if(e.target.classList.contains('btn-success')) {            

            const bookId = e.target.dataset.id;
            const book = this.inventory.findBook(bookId);

            const title = document.getElementById(`title-${book.id}`).value;
            const author = document.getElementById(`author-${book.id}`).value;
            const price = Number(document.getElementById(`price-${book.id}`).value);
            const stock = Number(document.getElementById(`stock-${book.id}`).value);
            const sold = Number(document.getElementById(`sold-${book.id}`).value);

            if(!title || !author || !price || price<0 || (!stock && stock != 0) || stock<0 || (!sold && sold != 0) || sold<0 ){
                alert('please enter valid data in input fields !!!');
                return;
            }
            
            book.title = title;
            book.author = author;
            book.price = price;
            book.stock = stock;
            book.sold = sold;
            book.isEditing = false;

            // console.log(book);
            // return;

            this.renderBooks();
            this.populateSelectField();
            this.renderBestSelling();

        }

    }

    
    renderBestSelling(){
        const books = this.inventory.getAllBooks();
        const container = document.getElementById("selling-container");                     
        container.innerHTML = "";
        
        books.sort((a, b) => b.sold - a.sold).forEach(book => { 
            container.innerHTML += `
                    <tr>
                        <td>${book.id}</td>
                        <td>${book.title}</td>
                        <td>${book.author}</td>
                        <td>$${book.price}</td>
                        <td>${book.stock}</td>
                        <td>${book.sold}</td>                        
                    </tr>
                `;
        });
    }
    

    populateSelectField(){
        const selectBook = document.getElementById('book-title');
        selectBook.innerHTML = '';

        this.inventory.getAllBooks().forEach(book => {
            selectBook.innerHTML += `
                <option value="${book.id}">${book.title}</option>
            `;            
        });        
    }

}





// DEMO DATA 

const book1 = new Book(1, "The Midnight Library", "Matt Haig", 14, 12);
const book2 = new Book(2, "the Atomic Habits", "James Clear", 16, 0);
const book3 =  new Book(3, "Project Hail Mary", "Andy Weir", 18, 8);
const book4 =  new Book(4, "Educated", "Tara Westover", 11, 15);
const book5 =  new Book(5, "Dune", "Frank Herbert", 10, 20);

const inventory = new Inventory();
inventory.addBook(book1);
inventory.addBook(book2);
inventory.addBook(book3);
inventory.addBook(book4);
inventory.addBook(book5);



const bookstore = new BookStore(inventory);
bookstore.renderBooks();

