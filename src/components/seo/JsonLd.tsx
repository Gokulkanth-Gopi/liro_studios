/** Prints structured data. "<" is escaped so the text can never close the script tag. */
const JsonLd = ({ data }: { data: object }) => (
    <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
);

export default JsonLd;
