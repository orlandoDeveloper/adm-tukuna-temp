import React from 'react';
import { FormDataConsumer, BooleanInput } from 'react-admin';

const FormattedBooleanInput = ({
    format,
    parse,
    source,
    options,
    ...props
}) => (
    <FormDataConsumer>
        {({ formData }) => (
            <BooleanInput
                options={{
                    checked: format(formData[source]),
                    ...options,
                }}
                format={format}
                parse={parse}
                source={source}
                {...props}
            />
        )}
    </FormDataConsumer>
);

FormattedBooleanInput.defaultProps = {
    options: {},
};

export default FormattedBooleanInput;
