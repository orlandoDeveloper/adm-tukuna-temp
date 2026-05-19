import * as React from 'react';

import {
    Create,
    SimpleForm,
    BooleanInput,
    FileInput,
    TextInput,
    FileField,
    useNotify,
} from 'react-admin';
import {
    useEffect, useState,
} from 'react';
import {
    Button, Card, CardContent, LinearProgress, Link, List, ListItem, ListItemText,
} from '@material-ui/core';
import { Add } from '@material-ui/icons';
import { makeStyles } from '@material-ui/core/styles';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';
import { VITAL_CARD_LAOD_BULLETINS } from '../../../api-router/api-router';

const useStyles = makeStyles((theme) => ({
    multilineColor: {
        color: 'white',
    },
    bitacora: {
        backgroundColor: 'black',
        width: '100%',
        paddingTop: '14px',
        paddingBottom: '14px',
        marginTop: '15px',
        borderRadius: '5px',
    },
}));

const PostFileLoadCreate = (props) => {
    const notify = useNotify();
    const classes = useStyles();
    const user = JSON.parse(localStorage.getItem('user'));
    const [dataFiles, setDataFiles] = useState([]);
    const [isDisableCargarBoletines, setIsDisableCargarBoletines] = useState(true);
    const [fileBitacora, setFileBitacora] = useState('');
    const [resultBitacora, setResultBitacora] = useState([]);
    const [isLoadingBitacora, setIsLoadingBitacora] = useState(false);

    useEffect(() => {
        if (dataFiles.length > 0) {
            // eslint-disable-next-line no-plusplus
            for (let i = dataFiles.length; i > 0; i--) {
                dataFiles.pop();
            }
        }
    }, [resultBitacora]);

    const loadDataBulletins = async () => {
        setIsLoadingBitacora(true);
        setResultBitacora([]);
        const sendData = [];
        // eslint-disable-next-line no-restricted-syntax
        for (const file of dataFiles) {
            // eslint-disable-next-line no-loop-func,no-await-in-loop
            await getBase64(file).then((dt) => {
                sendData.push({
                    name: file.name.split('.')[0],
                    file: dt.split(',')[1],
                    extension: file.name.split('.')[1],
                });
            }).catch((error) => console.log('error 64', error));
        }

        fetch(`${VITAL_CARD_LAOD_BULLETINS}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                accept: '*/* ',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(sendData),
        }).then((response) => response.text()
            .then((text) => ({
                status: response.status,
                statusText: response.statusText,
                headers: response.headers,
                body: text,
            })))
            .then(({
                status, statusText, headers, body,
            }) => {
                if (status !== 200) {
                    notify('Error al cargar boletines.', 'warning');
                    return;
                }

                const data = JSON.parse(body);
                setFileBitacora(data.bitacora);
                const resultTemp = atob(data.bitacora).split('\r');

                if (resultTemp.length > 20) {
                    const firstRecords = resultTemp.slice(0, 20);
                    const lastRecord = resultTemp[resultTemp.length - 2];
                    const dots = ['.', '.', '.'];
                    const bitacora = [...firstRecords, ...dots, lastRecord];
                    setResultBitacora(bitacora);
                } else {
                    setResultBitacora(resultTemp);
                }
            })
            .finally(() => {
                setDataFiles([]);
                setIsLoadingBitacora(false);
                setIsDisableCargarBoletines(true);
            });
    };

    function getBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = (error) => reject(error);
        });
    }

    const downloadBitacora = () => {
        const link = document.createElement('a');
        link.download = 'Bitacora.txt';
        link.href = `data:text/plain;base64,${fileBitacora}`;
        link.charset = 'ISO-8859-1';
        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    return (
        <Card>
            <CardContent>
                <SimpleForm
                    toolbar={false}
                    initialValues={{ aviso: resultBitacora }}
                >
                    {isLoadingBitacora === false
                        ? <FileInput
                            source="pdffile"
                            label="Cargar Ficheros"
                            value={[]}
                            // accept={['.int', '.nac', '.nov', '.tot', '.vcn', '.vct', '.amt', '.amn', '.uni']}
                            multiple={true}
                            onChange={(e) => {
                                setDataFiles(e);
                                setIsDisableCargarBoletines(false);
                            }}
                        >
                            <FileField source="src" title="Aviso" />
                        </FileInput> : <div style={{
                            height: '129px', width: '100%', display: 'table',
                        }}>
                            <div style={{ display: 'table-cell', verticalAlign: 'middle' }}>
                                <LinearProgress/>
                            </div>
                        </div>}
                    <OutlinedDiv>
                        <Button
                            variant="contained"
                            color="primary"
                            disabled={isDisableCargarBoletines || isLoadingBitacora}
                            startIcon={<Add />}
                            onClick={ (e) => loadDataBulletins()}
                        >
                            Cargar Boletines
                        </Button>
                    </OutlinedDiv>
                    <div className={classes.bitacora}>
                        <List dense={true} disablePadding={true}>
                            {/* eslint-disable-next-line react/jsx-key */}
                            {resultBitacora.map((item) => (<ListItem dense={true} style={{ paddingTop: '0px', paddingBottom: '0px' }}>
                                <ListItemText style={{ color: 'white', marginTop: '0px', marginBottom: '0px' }} primary={item}/>
                            </ListItem>))}
                            {resultBitacora.length > 0 ? <ListItem dense={true} style={{ paddingTop: '0px', paddingBottom: '0px' }}>
                                <Link onClick={downloadBitacora} style={{ cursor: 'pointer' }}>{'(Ver Bitácora Completa)'}</Link>
                            </ListItem> : null }
                        </List>
                    </div>
                </SimpleForm>
            </CardContent>
        </Card>
    );
};

PostFileLoadCreate.propTypes = {

};

export default PostFileLoadCreate;
