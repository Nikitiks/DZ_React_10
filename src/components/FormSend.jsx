import 'bootstrap/dist/css/bootstrap.min.css';
import { useState } from 'react';
import {Button, Form, Alert} from 'react-bootstrap'


export default function FormSend(){
const [user, setUser]=useState({
    name:'',
    email:'',
    message: '',

});

const handleSetUser = (e)=>{
    setUser(prev=>({
        ...prev,
        [e.target.name]: e.target.value
    }));
}
const [showAlert, setShowAlert] = useState(false);

const handleShowAlert=(e)=>{
    e.preventDefault();
    setShowAlert(true);

}
const handleCloseAlert =()=>{
    setShowAlert(false);
}

    return(<>
    <AlertUser user={user} show={showAlert} onCloseAlert={handleCloseAlert}/>
    <Form className='col-6 container'>
        <Form.Group className='mb-3'>
            <Form.Label>Name</Form.Label>
            <Form.Control name='name' value={user.name} onChange={handleSetUser} required/>
        </Form.Group>
        <Form.Group className='mb-3'>
            <Form.Label>Email</Form.Label>
            <Form.Control type='email' name='email' value={user.email} onChange={handleSetUser} required/>
        </Form.Group>
        <Form.Group className='mb-3'>
            <Form.Label>Message</Form.Label>
            <Form.Control as={"textarea"} rows={3} name='message' value={user.message} onChange={handleSetUser} required/>
        </Form.Group>
        <Button variant='success' onClick={handleShowAlert}>Send</Button>
    </Form>
    </>)
}

const AlertUser = ({user,show,onCloseAlert}) =>{

    return(<>
    {show && (<div className='container mb-3'>
        <Alert variant={'success'} onClose={onCloseAlert} dismissible className="col-8 ">
            <div><strong>Имя:</strong> {user.name}</div>
            <div><strong>Email:</strong> {user.email}</div>
            <div><strong>Сообщение:</strong> {user.message}</div>
        </Alert>
    </div>)}
    </>)
}