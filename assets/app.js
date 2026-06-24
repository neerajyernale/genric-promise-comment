const  cl = console.log;
const nameControl = document.getElementById('name');
const emailControl = document.getElementById('email');
const bodyControl = document.getElementById('body');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');
const form = document.getElementById('commentForm');
const cContainer = document.getElementById('cContainer');
const spinner =  document.getElementById('spinner');

let baseURL = "https://jsonplaceholder.typicode.com";
let posturl = `${baseURL}/comments`;
function snackbar(msg,icon){
    Swal.fire({
        title:msg,
        icon:icon,
        timer:3000
    })
}
let commentArr = [];

function makeApiCall(methodName,api_url,body=null){
    spinner.classList.remove('d-none');
    return new Promise((resolve,reject)=>{
    let xhr = new XMLHttpRequest();
     xhr.open(methodName,api_url,true);
     xhr.setRequestHeader("Content-Type", "application/json");
     xhr.send(body ? JSON.stringify(body):null);
     xhr.onload = function () {
        if(xhr.status>=200 && xhr.status<=299){
            resolve(JSON.parse(xhr.response))
        }else{
            reject(xhr);

        }
     };
     xhr.onerror = function (){
        reject(xhr)
     };
      

    })
    xhr.onerror = function (){
        reject(xhr);
    }
   
}


function craeteCard(arr){
    let result = '';
    arr.forEach(com=>{
        result+=`
        <div class="col-md-4 mt-3 mb-3" id="${com.id}">
        <div class='card shadow h-100'>
        <div class='card-header'>
        <h1>${com.name}</h1>    
        </div>
        <div class='card-body'>
        <h2>${com.email}</h2>
        <p>${com.body}</p>
        </div>
        
        <div class='card-footer d-flex justify-content-between'>
       <button class="btn btn-sm btn-outline-primary" onclick="onEdit(this)"> Edit</button>
       <button class="btn btn-sm btn-outline-danger" onclick="onRemove(this)">Remove</button>
        </div>        
        </div>        
        </div>
        `
    })
    cContainer.innerHTML=result;
}

function fetchCard(){
    makeApiCall('GET',posturl)
    .then((data)=>{
        commentArr = data

        craeteCard(commentArr);
    })
    .catch(err=>{
        snackbar('something went wrong',error);
    })
    .finally(()=>{
     spinner.classList.add('d-none');
    })
}
fetchCard();

function onCreate(ele){
    ele.preventDefault();
    let newObj = {
        name:nameControl.value,
        email:emailControl.value,
        body:bodyControl.value
    }
    commentArr.push(newObj);
    makeApiCall('POST',posturl,newObj)
    .then(res=>{
        createCardOnUi(res);
        form.reset();
        snackbar('comment added successfully','success');
    })
    .catch(err=>{
        snackbar('something went wrong in this','error')
    })
    .finally(()=>{
        spinner.classList.add('d-none');
    })
}

function createCardOnUi(obj){
    let card = document.createElement('div');
    card.id = obj.id;
    card.className = 'col-md-4';
    card.innerHTML=` <div class='card shadow h-100'>
        <div class='card-header'>
        <h1>${obj.name}</h1>    
        </div>
        <div class='card-body'>
        <h2>${obj.email}</h2>
        <p>${obj.body}</p>
        </div>        
        <div class='card-footer d-flex justify-content-between'>
       <button class="btn btn-sm btn-outline-primary" onclick="onEdit(this)"> Edit</button>
       <button class="btn btn-sm btn-outline-danger" onclick="onRemove(this)">Remove</button>   
        </div>        
        </div> `
        cContainer.prepend(card);
        form.reset();
};
form.addEventListener('submit',onCreate);

function onEdit(ele){
    let editId = ele.closest('.col-md-4').id;
    let editUrl = `${baseURL}/comments/${editId}`;
    localStorage.setItem('editId',editId);
    makeApiCall('GET',editUrl,null)
    .then((res)=>{
        nameControl.value= res.name;
        emailControl.value=res.email;
        bodyControl.value = res.body;
        addBtn.classList.add('d-none');
        updateBtn.classList.remove('d-none');
         form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    })
    .catch(err=>{
        snackbar('something went wrong','erroe')
    })
   .finally(()=>{
    spinner.classList.add('d-none');
    })

}

function onUpdate(e){
    e.preventDefault();
    let updateId = localStorage.getItem('editId');
    let updateObj = {
        name:nameControl.value,
        email:emailControl.value,
        body:bodyControl.value

    }
    let updateUrl = `${baseURL}/comments/${updateId}`;
    makeApiCall('PATCH',updateUrl,updateObj)
    .then(res=>{
        let card = document.getElementById(updateId);
        card.querySelector('.card-header h1').innerHTML=res.name;
        card.querySelector('.card-body h2').innerHTML = res.email;
        card.querySelector('.card-body p').innerHTML = res.body;
        addBtn.classList.remove('d-none');
        updateBtn.classList.add('d-none');
         card.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
        snackbar('comment updated successfully','success');
        form.reset();
    })
    .catch(err=>{
        snackbar('something went wrong ','error')
    })
    .finally(()=>{
        spinner.classList.add('d-none');
    })
}
updateBtn.addEventListener('click',onUpdate);

function onRemove(ele) {
    const removeId = ele.closest('.col-md-4').id;
    const removeUrl = `${baseURL}/comments/${removeId}`;

    Swal.fire({
        title: `Are you sure? You want to remove this post id="${removeId}"?`,
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        if (result.isConfirmed) {
            makeApiCall('DELETE', removeUrl)
            .then(res => {
            document.getElementById(removeId).remove();
            Swal.fire({
            title: "Deleted!",
            text: "The user has been deleted.",
            icon: "success"
            });
            })
            .catch(err => {
            snackbar('Delete failed', 'error');
            console.error(err);
            })
            .finally(()=>{
            spinner.classList.add('d-none');
            })
        }
    });
}

