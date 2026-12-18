import express from 'express';
import bodyParser from 'body-parser';
import {filterImageFromURL, deleteLocalFiles} from './util/util.js';



  // Init the Express application
  const app = express();

  // Set the network port
  const port = process.env.PORT || 8082;
  
  // Use the body parser middleware for post requests
  app.use(bodyParser.json());

  // @TODO1 IMPLEMENT A RESTFUL ENDPOINT
  // GET /filteredimage?image_url={{URL}}
  // endpoint to filter an image from a public url.
  // IT SHOULD
  //    1
  //    1. validate the image_url query
  //    2. call filterImageFromURL(image_url) to filter the image
  //    3. send the resulting file in the response
  //    4. deletes any files on the server on finish of the response
  // QUERY PARAMATERS
  //    image_url: URL of a publicly accessible image
  // RETURNS
  //   the filtered image file [!!TIP res.sendFile(filteredpath); might be useful]

    /**************************************************************************** */
  // GET /filteredimage?image_url={{URL}}
  // Downloads an image from a public URL, filters it and returns the result
  app.get("/filteredimage", async (req, res) => {
    const { image_url } = req.query;

    // 1. Validate that the query parameter exists
    if (!image_url) {
      return res.status(400).send({ error: "image_url query parameter is required" });
    }

    // 2. Validate that it is a well-formed http/https URL
    let url;
    try {
      url = new URL(image_url);
    } catch {
      return res.status(400).send({ error: "image_url is not a valid URL" });
    }
    if (!["http:", "https:"].includes(url.protocol)) {
      return res.status(400).send({ error: "image_url must start with http:// or https://" });
    }

    // 3. Download and filter the image
    let filteredPath;
    try {
      filteredPath = await filterImageFromURL(image_url);
    } catch (error) {
      // The URL is not an image, or it could not be downloaded/processed
      return res.status(422).send({ error: "Unable to process image: the URL does not point to a valid image" });
    }

    // 4. Send the filtered image, then delete it from the server
    res.status(200).sendFile(filteredPath, (err) => {
      deleteLocalFiles([filteredPath]);
      if (err) console.error("Error sending file:", err);
    });
  });
  //! END @TODO1
  
  // Root Endpoint
  // Displays a simple message to the user
  app.get( "/", async (req, res) => {
    res.send("try GET /filteredimage?image_url={{}}")
  } );
  

  // Start the Server
  app.listen( port, () => {
      console.log( `server running http://localhost:${ port }` );
      console.log( `press CTRL+C to stop server` );
  } );
