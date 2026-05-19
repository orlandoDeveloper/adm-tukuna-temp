import * as React from 'react';
import {
    Button,
    TextInput,
    FormWithRedirect,
} from 'react-admin';
import IconContentAdd from '@material-ui/icons/Add';
import IconCancel from '@material-ui/icons/Cancel';

import Dialog from '@material-ui/core/Dialog';
import DialogTitle from '@material-ui/core/DialogTitle';
import DialogContent from '@material-ui/core/DialogContent';
import DialogActions from '@material-ui/core/DialogActions';
import { useEffect, useState } from 'react';
import {
    VITAL_CARD_INFO_CLIENT_API,

} from '../../../api-router/api-router';

const ShowQuickInformation = (props) => {
    const [showDialog, setShowDialog] = useState(false);
    const user = JSON.parse(localStorage.getItem('user'));
    const [dataClienteInfo, setDataClienteInfo] = useState([]);

    useEffect(() => {
        console.log('entra');
    }, [dataClienteInfo]);

    const handleClick = () => {
        setShowDialog(true);
        if (props.id !== undefined) {
            fetch(`${VITAL_CARD_INFO_CLIENT_API}/${props.id}`, {
                headers: { authorization: `Bearer ${user.token}` },
                method: 'GET',
            })
                .then((response) => response.json())
                .then((json) => {
                    setDataClienteInfo(json.direccion);
                }).catch((error) => console.log());
        }
    };

    const handleCloseClick = () => {
        setShowDialog(false);
    };

    return (
        <>
            <Button onClick={handleClick} label="Info" size="large" >
                <IconContentAdd/>
            </Button>
            <Dialog
                fullWidth
                open={showDialog}
                aria-label="Create post"
            >
                <DialogTitle>Información Cliente</DialogTitle>

                <FormWithRedirect
                    resource="infoclients"
                    render={({
                        handleSubmitWithRedirect,
                        pristine,
                        saving,
                    }) => (
                        <>
                            <DialogContent dividers>
                                <TextInput source="direccion" initialValue={dataClienteInfo.direccion}
                                    disabled={true} options={{ fullWidth: true }}/>
                                <TextInput source="telefono" initialValue={dataClienteInfo.telefono}
                                    disabled={true} options={{ fullWidth: true }}/>
                            </DialogContent>
                            <DialogActions>
                                <Button
                                    label="ra.action.close"
                                    variant="contained"
                                    onClick={handleCloseClick}
                                >
                                    <IconCancel/>
                                </Button>
                            </DialogActions>
                        </>
                    )}
                />
            </Dialog>
        </>
    );
};

export default ShowQuickInformation;
